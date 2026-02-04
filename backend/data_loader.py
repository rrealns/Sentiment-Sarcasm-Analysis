# data_loader.py
import pandas as pd
import json
import sys

def load_data():
    columns = ['target','id','date','flag','user','text']
    data = pd.read_csv('training.1600000.processed.noemoticon.csv', encoding='latin-1', names=columns)
    data['sentiment'] = data['target'].replace({0:'negative',4:'positive'})
    return data[['text','sentiment']]

if __name__ == "__main__":
    try:
        data = load_data()
        # Convert to JSON for transmission
        sample_data = data.head(100).to_dict('records')
        sentiment_counts = data['sentiment'].value_counts().to_dict()
        
        result = {
            'sample': sample_data,
            'sentiment_counts': sentiment_counts,
            'total_rows': len(data)
        }
        
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)