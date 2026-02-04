# sample_analysis.py
import json
import sys
import pandas as pd
from transformers import pipeline
from sklearn.metrics import accuracy_score

def analyze_samples(sample_size):
    columns = ['target','id','date','flag','user','text']
    data = pd.read_csv('training.1600000.processed.noemoticon.csv', encoding='latin-1', names=columns)
    data['sentiment'] = data['target'].replace({0:'negative',4:'positive'})
    
    # Sample data
    sample = data.sample(int(sample_size)).copy()
    
    # Clean text
    def clean_text(t):
        import re
        return re.sub(r"http\S+|www\S+", "", t).strip()
    
    sample['clean'] = sample['text'].apply(clean_text)
    
    # Load model
    tweet_sent = pipeline("sentiment-analysis",
        model="cardiffnlp/twitter-roberta-base-sentiment-latest",
        tokenizer="cardiffnlp/twitter-roberta-base-sentiment-latest")
    
    tweet_map={'LABEL_0':'negative','LABEL_1':'neutral','LABEL_2':'positive'}
    
    # Predict
    preds = tweet_sent(list(sample['clean']))
    sample['pred'] = [tweet_map[p['label']] for p in preds]
    sample['confidence'] = [p['score'] for p in preds]
    
    # Calculate accuracy
    filt = sample[sample['pred'] != "neutral"]
    acc = accuracy_score(filt['sentiment'], filt['pred'])
    
    # Prepare results
    results = {
        'accuracy': acc,
        'sample_size': int(sample_size),
        'neutral_percentage': (sample['pred'] == 'neutral').mean() * 100,
        'samples': []
    }
    
    # Add sample data
    for _, row in sample.head(10).iterrows():
        results['samples'].append({
            'text': row['clean'],
            'actual': row['sentiment'],
            'predicted': row['pred'],
            'confidence': row['confidence']
        })
    
    return results

if __name__ == "__main__":
    try:
        sample_size = sys.argv[1] if len(sys.argv) > 1 else "100"
        result = analyze_samples(sample_size)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)