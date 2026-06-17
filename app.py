import hashlib
import json
import os
import random
from datetime import date
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

LEADERBOARD_FILE = os.path.join(os.path.dirname(__file__), 'leaderboard.json')

ZODIAC_MAPPING = {
    "aries": "牡羊座 (Aries)",
    "taurus": "牡牛座 (Taurus)",
    "gemini": "双子座 (Gemini)",
    "cancer": "蟹座 (Cancer)",
    "leo": "獅子座 (Leo)",
    "virgo": "乙女座 (Virgo)",
    "libra": "天秤座 (Libra)",
    "scorpio": "蠍座 (Scorpio)",
    "sagittarius": "射手座 (Sagittarius)",
    "capricorn": "山羊座 (Capricorn)",
    "aquarius": "水瓶座 (Aquarius)",
    "pisces": "魚座 (Pisces)",
}

# Ensure leaderboard file exists
if not os.path.exists(LEADERBOARD_FILE):
    with open(LEADERBOARD_FILE, 'w', encoding='utf-8') as f:
        json.dump([], f, ensure_ascii=False, indent=2)

def read_leaderboard():
    try:
        with open(LEADERBOARD_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return []

def write_leaderboard(data):
    try:
        with open(LEADERBOARD_FILE, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        print(f"Error writing leaderboard: {e}")

def get_fortune_data(zodiac, name=""):
    zodiac_name = ZODIAC_MAPPING.get(zodiac.lower(), "不明な星座")
    today_str = date.today().isoformat()
    
    seed_str = f"{today_str}-{zodiac.lower()}-{name.strip()}"
    seed_hash = int(hashlib.md5(seed_str.encode('utf-8')).hexdigest(), 16)
    
    local_random = random.Random(seed_hash)
    
    fortunes = [
        {
            "title": "超大吉 ✨",
            "rating": 5,
            "desc": "奇跡のような素晴らしい1日になります！あなたの魅力が最大限に発揮され、周囲からの注目を集めるでしょう。新しい挑戦を始める絶好のチャンスです。"
        },
        {
            "title": "大吉 🌟",
            "rating": 5,
            "desc": "非常に運気が高く、何事もスムーズに進む日です。前向きなエネルギーがあなたの味方をしています。やりたいことがあれば自信を持って行動に移しましょう。"
        },
        {
            "title": "中吉 🎉",
            "rating": 4,
            "desc": "良好なコンディションの1日です。対人関係が円滑で、嬉しいニュースが舞い込んでくるかもしれません。身近な人への感謝を言葉にすると吉。"
        },
        {
            "title": "吉 🍀",
            "rating": 4,
            "desc": "穏やかで心地よい1日を過ごせます。これまでの努力が少しずつ形になり始める時期です。自分のペースを大切にして、一歩ずつ進みましょう。"
        },
        {
            "title": "小吉 🌸",
            "rating": 3,
            "desc": "日常の中に小さな幸せや喜びがたくさん見つかる日です。急がず、ゆったりとした気持ちで過ごすことで、運気がさらに上向いていきます。"
        },
        {
            "title": "末吉 🍃",
            "rating": 3,
            "desc": "準備期間に適した1日です。大きな決断は避け、まずは現状の整理や足元を固めることに専念しましょう。午後に向けて運気が回復します。"
        },
        {
            "title": "凶 (対策あり) 🕯️",
            "rating": 2,
            "desc": "エネルギーがやや低迷ぎみな日です。無理をせず、自分をいたわる時間を多めに作りましょう。ラッキーアイテムを身につけることで、トラブルを回避できます。"
        }
    ]
    
    fortune_choice = local_random.choice(fortunes)
    
    love_rating = local_random.randint(1, 5)
    work_rating = local_random.randint(1, 5)
    money_rating = local_random.randint(1, 5)
    
    items = [
        "お気に入りの本", "アロマキャンドル", "温かいココア", "シルバーの指輪", 
        "レザーのキーケース", "ハンドクリーム", "折りたたみ傘", "ミントの香水", 
        "新しいノート", "お洒落なコースター"
    ]
    colors = [
        "ロイヤルブルー", "ローズマリーグリーン", "アプリコットオレンジ", 
        "ラベンダーパープル", "ピュアゴールド", "クラシックレッド", 
        "ミルクホワイト", "オニキスブラック", "ミントグリーン", "さくらピンク"
    ]
    
    lucky_item = local_random.choice(items)
    lucky_color = local_random.choice(colors)
    
    return {
        "zodiac": zodiac_name,
        "name": name.strip() or "ゲスト",
        "date": today_str,
        "fortune": fortune_choice["title"],
        "rating": fortune_choice["rating"],
        "description": fortune_choice["desc"],
        "love": love_rating,
        "work": love_rating,
        "money": money_rating,
        "lucky_item": lucky_item,
        "lucky_color": lucky_color
    }

# ----------------- ROUTES -----------------

@app.route('/')
def portal():
    return render_template('portal.html')

@app.route('/fortune')
def fortune():
    return render_template('fortune.html')

@app.route('/game')
def game():
    return render_template('game.html')

# ----------------- API ENDPOINTS -----------------

@app.route('/api/fortune', methods=['POST'])
def api_fortune():
    data = request.get_json() or {}
    zodiac = data.get('zodiac', 'aries')
    name = data.get('name', '')
    
    if zodiac.lower() not in ZODIAC_MAPPING:
        return jsonify({"error": "Invalid zodiac sign"}), 400
        
    fortune = get_fortune_data(zodiac, name)
    return jsonify(fortune)

@app.route('/api/leaderboard', methods=['GET', 'POST'])
def api_leaderboard():
    if request.method == 'GET':
        scores = read_leaderboard()
        # Sort by turns (ascending) and then time (ascending)
        sorted_scores = sorted(scores, key=lambda x: (x.get('turns', 999), x.get('time', 999)))
        return jsonify(sorted_scores[:10])  # Top 10
        
    elif request.method == 'POST':
        data = request.get_json() or {}
        name = data.get('name', '').strip() or "名無しのアストロ"
        turns = data.get('turns')
        time_elapsed = data.get('time')
        
        if turns is None or time_elapsed is None:
            return jsonify({"error": "Missing turns or time"}), 400
            
        scores = read_leaderboard()
        scores.append({
            "name": name,
            "turns": int(turns),
            "time": int(time_elapsed),
            "date": date.today().isoformat()
        })
        write_leaderboard(scores)
        return jsonify({"success": True})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
