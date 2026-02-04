# sentiment_analysis.py
import json
import sys
from transformers import pipeline

def analyze_sentiment(text):
    general_sent = pipeline("sentiment-analysis",
        model="distilbert-base-uncased-finetuned-sst-2-english")
    
    result = general_sent(text)[0]
    return {
        'label': result['label'],
        'score': result['score']
    }

if __name__ == "__main__":
    try:
        text = sys.argv[1] if len(sys.argv) > 1 else ""
        result = analyze_sentiment(text)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)