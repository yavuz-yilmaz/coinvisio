> Historical source-project documentation retained for context; statements about deployments, benchmarks and scaling are not independently validated for this portfolio edition. See [current architecture](architecture.md).

# CoinVisioBrain: Yapay Zeka ve Veri Analizi Detaylı Analizi

CoinVisioBrain, sistemin kalbini oluşturan, verileri alıp anlamlandıran ve Supabase üzerinden frontend'e sunulmasını sağlayan Python tabanlı mikroservistir. Hugging Face Spaces üzerinde çalışan bu yapı, tamamen otonom ve periyodik (cron-tabanlı) bir işleyişe sahiptir. Aşağıda bu sistem içerisinde kullanılan YZ (AI) algoritmalarının, veri işlem hatlarının ve karar mekanizmalarının detaylı bir analizi bulunmaktadır.

## 1. Veri Kaynağı ve Ön İşleme
CoinVisioBrain, ham verileri (Fiyatlar, Hacim, OHLCV) dış API'lerden (Yahoo Finance, CoinGecko) çeker. Veriler Python'ın güçlü kütüphanesi olan `pandas` ile işlenir ve `pandas_ta` (Technical Analysis) kütüphanesi yardımıyla Feature Engineering (Özellik Çıkarımı) adımlarından geçirilir. Çıkarılan başlıca özellikler:
- **RSI (Relative Strength Index):** Aşırı alım/satım bölgelerini tespit için.
- **EMA (Exponential Moving Average):** 20 ve 50 günlük trend analizi.
- **ATR (Average True Range):** Oynaklık (volatility) hesabı ve Dinamik Stop-Loss seviyelerinin belirlenmesi için.
- **Getiri (Returns) ve Hacim Değişimi (Volume Change).**

---

## 2. Kullanılan Yapay Zeka Modelleri ve Algoritmalar

### A. Akıllı Sinyal Üretimi (Smart Signals)
**Model:** `Linear Regression` (Scikit-Learn)
**Dosya:** `smart_signals.py`
Sistem, her bir coin için Kısa (1 gün), Orta (7 gün) ve Uzun (30 gün) vadeli fiyat tahmin modelleri eğitir.
*   **Çalışma Mantığı:** Öğrenme sürecine `Close`, `RSI`, `EMA_20`, `EMA_50`, ve `Volume` özellikleri dahil edilir. Hedef (Target) olarak gelecekteki fiyat kaydırılır (Shift).
*   **Karar Mekanizması:** Modelin tahmin gücü $R^2$ (R-squared) skoruyla ölçülür ($>0.5$ güvenilirlik sınırı). Model anlık fiyatın %1 üstünü tahmin ederse `LONG`, %1 altını tahmin ederse `SHORT` sinyali üretir.
*   **Risk Yönetimi:** `ATR` göstergesi kullanılarak otomatik `Stop Loss` (Giriş Fiyatı \u00b1 2 * ATR) hesaplanır.
*   **Performans:** Sistem `ProcessPoolExecutor` kullanarak coin analizlerini çok çekirdekli asenkron yapıda (Hugging Face kapasitesine uygun paralel işleme) çalıştırır.

### B. Otomatik Optimizasyon (Reinforcement Learning Benzeri Sistem)
**Model:** Kural Tabanlı Reward (Ödül/Ceza) Ağırlıklandırması
**Dosya:** `rl_optimizer.py`
Tahmin modellerinin zaman içinde bozulmasını engellemek için kurulan oto-kontrol sistemidir.
*   **Çalışma Mantığı:** Her döngüde bir önceki günün sinyalleri değerlendirilir (`model_performance` tablosu). `LONG` sinyali kârda ise $+1$ (Reward), zararda ise $-1$ verilir.
*   **Filtreleme:** Son işlemlerin isabet oranı (Accuracy) hesaplanır. İsabet oranı %40'ın altına düşen coinler için **sinyal üretimi otomatik olarak durdurulur** (`is_active = False`). Bu sayede sadece tahmin edilebilirliği yüksek varlıklarda sinyal üretilir.

### C. Piyasa Rejimi Analizi (Market Regime)
**Algoritma:** `K-Means Clustering` (Denetimsiz Öğrenme / Scikit-Learn)
**Dosya:** `market_regime.py`
Tüm pazarın genel gidişatını (Boğa, Ayı, Yatay) belirlemek için kullanılır.
*   **Özellikler (Features):** Marketin genel `Avg_Returns` (Ortalama Getiri) ve `Avg_Volatility` (Ortalama Oynaklık) metrikleri çıkarılır ve `StandardScaler` ile ölçeklenir.
*   **Kümeleme (Clustering):** Matematiksel olarak K=3 verilerek algoritmaya 3 küme oluşturması söylenir. Ortalama getirisi en düşük küme `Bear` (Ayı), ortadaki `Sideways` (Yatay), en yüksek olan `Bull` (Boğa) olarak sistem tarafından dinamik etiketlenir.

### D. Anomali Tespiti (Anomaly Detection)
**Algoritma:** `Isolation Forest` (Denetimsiz Anomali Tespiti / Scikit-Learn)
**Dosya:** `anomaly.py`
Marketteki olağandışı hareketleri (Pump, Dump, Hacim Patlamaları) yakalamayı amaçlar.
*   **Çalışma Mantığı:** Günlük "Getiri" (Returns) ve "Hacim Değişimleri" kullanılarak veri ağaçları oluşturulur. %5 Contamination (Aykırılık oranı) ile çalışır. 
*   **Karar Ağacı:** Model `-1` (anomali) döndürdüğünde, hareketin yönüne bakılarak "High Volume Crash", "Pump" veya "Volume Spike" olarak isimlendirilir ve veri tabanına yazılır.

### E. LLM Analisti (Otonom İstemci)
**Model:** `gpt-oss-120b` 
**Dosya:** `llm_analyst.py`
Otonom bir yazar/analist ajanıdır. 
*   **Veri Beslemesi:** Supabase'den güncel Market Rejimi verilerini, bugün tespit edilen anormallikleri ve Risk Profil algoritmasından çıkan Top-Tier tavsiyeleri okur.
*   **İşlem:** Bu saf verileri gpt-oss-120b'e bağlam olarak verip, profesyonel tonda, İngilizce bir günlük özet (Daily Insight) metni yazdırmasını ister. Modelin tonuna göre de pazar duygusunu (Positive, Negative, Neutral) çıkartıp Supabase'deki `daily_insights` tablosuna aktarır.

### F. Iris AI Chatbot & RAG Engine
**Model:** `gpt-oss-120b` + `Tavily Web Search` + `Redis Pub/Sub`
**Dosya:** `iris.py`
Sistemin kullanıcıyla canlı olarak görüştüğü karmaşık chat arayüzüdür.
*   **Karar Mekanizması (Planlama):** Kullanıcının mesajı geldiğinde, ilk gpt-oss-120b çağrısı `_plan_execution` metoduna gider ve mesajdan Crypto Sembolünü (örn. BTC-USD) ve internet araması (Web Search) gerekip gerekmediğini JSON formatında ayrıştırır.
*   **RAG (Retrieval-Augmented Generation):** Eğer tespit edilen bir sembol varsa Supabase taranarak o coinin son fiyatı, anormallikleri, teknik sinyalleri ve profili metin haline getirilir. Eğer internet araması lazımsa, Tavily API ile Twitter, Reddit, CoinDesk gibi onaylı kaynaklardan son haberler çekilir. Ek olarak, savaș, jeopolitik gibi küresel metrikler makro analiz için toplanır.
*   **Streaming Tüketimi:** Elde edilen devasa veri kümesi "Wall Street Trader" kişiliği giydirilen ana modele yedirilir. Modelin ürettiği her bir kelime (token) anlık olarak `Redis Channel` üzerinden yayınlanır (Pub/Sub). Worker ve Frontend bu kanalı dinleyerek ekrana kelime kelime yazar. Bu, Hugging Face üzerinde uzun süren yanıtların Timeout'a düşmesini engeller ve mükemmel bir hız sağlar.

## 3. Sonuç
CoinVisioBrain, izole makine öğrenimi modellerinin (Regresyon, K-Means, Isolation Forest) büyük dil modelleriyle (gpt-oss-120b) kusursuzca birleştirildiği hibrit bir zeka havuzudur. Sistemin kalıcı depolamadan ziyade `Supabase` ve `Redis`'i bir geçiş köprüsü olarak kullanması, modüleriteyi ve ölçeklenebilirliği zirveye taşımıştır.
