# sarcasm_detection.py
import json
import sys
import re
import emoji
import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

def clean_text(t):
    return re.sub(r"http\S+|www\S+", "", t).strip()

def minimal_clean(t):
    return re.sub(r"\s+", " ", t.replace("\n"," ").strip())

def extract_emojis(t):
    return [c for c in t if c in emoji.EMOJI_DATA]

def uppercase_ratio(t):
    letters=[c for c in t if c.isalpha()]
    return sum(c.isupper() for c in letters)/len(letters) if letters else 0

def elongated_ratio(t):
    toks=re.findall(r"\w+", t)
    return sum(1 for t in toks if re.search(r"(.)\\1{2,}", t))/len(toks) if toks else 0

def sarcasm_patterns(t):
    pats=[r"yeah right", r"said no one ever", r"as if", r"oh great"]
    return any(re.search(p, t.lower()) for p in pats)

def heuristic_score(t):
    score=0; weight=0
    emos=extract_emojis(t)
    strong={"🙄","😏","😂","😒"}

    if any(e in strong for e in emos):
        score+=0.9; weight+=0.9

    if sarcasm_patterns(t):
        score+=0.9; weight+=0.9

    up=uppercase_ratio(t)
    if up>0.2:
        score+=up*0.4; weight+=0.4

    elong=elongated_ratio(t)
    if elong>0:
        score+=elong*0.3; weight+=0.3

    return score/weight if weight>0 else 0.05

def sarcasm_model_prob(text):
    """Return prob of sarcasm = prob(index 1)"""
    tok=AutoTokenizer.from_pretrained("helinivan/english-sarcasm-detector")
    mod=AutoModelForSequenceClassification.from_pretrained("helinivan/english-sarcasm-detector")
    
    inputs=tok([text.lower()], return_tensors="pt", padding=True, truncation=True)
    logits=mod(**inputs).logits
    probs=torch.softmax(logits, dim=1)[0].tolist()
    prob_sar=probs[1]             # index 1 = sarcastic
    return prob_sar

def ensemble_sarcasm(text, alpha=0.75):
    model_p = sarcasm_model_prob(text)
    rule_p = heuristic_score(text)

    # Because model gives low values for sarcasm
    model_flag = 1.0 if model_p > 0.07 else 0.0   # key fix
    model_weighted = 0.8 * model_flag + 0.2 * model_p    # smoothing

    combined = alpha * model_weighted + (1-alpha) * rule_p
    return {
        'combined': combined,
        'model_p': model_p,
        'rule_p': rule_p,
        'model_flag': model_flag,
        'is_sarcastic': combined >= 0.5
    }

if __name__ == "__main__":
    try:
        text = sys.argv[1] if len(sys.argv) > 1 else ""
        alpha = float(sys.argv[2]) if len(sys.argv) > 2 else 0.75
        
        clean = minimal_clean(text)
        result = ensemble_sarcasm(clean, alpha)
        
        # Add additional features for UI
        result['emojis'] = extract_emojis(clean)
        result['uppercase_ratio'] = uppercase_ratio(clean)
        result['elongated_ratio'] = elongated_ratio(clean)
        result['sarcasm_patterns'] = sarcasm_patterns(clean)
        
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'error': str(e)}))
        sys.exit(1)