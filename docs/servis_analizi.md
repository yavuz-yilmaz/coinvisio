> Historical source-project documentation retained for context; statements about deployments, benchmarks and scaling are not independently validated for this portfolio edition. See [current architecture](architecture.md).

# CoinVisio Sistem Analiz Raporu

Bu belge, CoinVisio backend servislerinin detaylı teknik analizini sunar ve frontend tasarımı ile implementasyonuna rehberlik etmeyi amaçlar.

## 1. Sisteme Genel Bakış

CoinVisio hibrit bir mimari kullanır:
*   **Legacy/Çekirdek Analiz**: Python scriptleri (`pythons/`) ağır veri çekme işlemlerini, analizi, ML (Makine Öğrenimi) sinyallerini ve LLM (Büyük Dil Modeli) etkileşimlerini yönetir.
*   **Backend Servisleri**: .NET 9 Web API'leri (`CoinService`, `InsightService`, vb.) bu verileri Supabase üzerinden frontend'e sunar.
*   **Veritabanı**: Supabase (PostgreSQL) merkezi veri deposudur.
*   **Gerçek Zamanlı (Realtime)**: Supabase Realtime & Redis (LLM streaming için).

---

## 2. Servis Bazlı Analiz

### 🪙 CoinService
**Amaç**: Coin verilerini, aramaları, geçmiş fiyatları ve kullanıcı izleme listelerini (watchlist) yönetir.
**Base URL**: `/api/Coin`
**Kimlik Doğrulama**: Bearer Token (JWT) gerektirir.

| Metot | Endpoint | Açıklama | Frontend Kullanımı |
| :--- | :--- | :--- | :--- |
| `GET` | `/popular` | Logosu ve adı ile birlikte aktif/popüler coinleri döndürür. | **Landing Page / Dashboard**: "Popüler Coinler" kayan yazı veya listesi. |
| `GET` | `/search?keyword={kw}` | `search_crypto_symbols` RPC fonksiyonu ile sembol/isim bazlı coin araması yapar. | **Global Arama Çubuğu**: Otomatik tamamlamalı arama. |
| `GET` | `/history/{symbol}?limit=100` | `get_symbol_history` RPC fonksiyonu ile OHLCV fiyat geçmişini getirir. | **Grafik Bileşeni**: Fiyat grafiklerini çizmek için (örn: TradingView grafiği). |
| `GET` | `/mywatchlist` | Mevcut kullanıcının izlediği coinleri döndürür. | **Dashboard**: "İzleme Listem" kenar çubuğu veya widget'ı. |
| `POST` | `/mywatchlist/add?symbol={s}` | Kullanıcının izleme listesine bir coin ekler. | **Coin Detay/Arama**: "Yıldızla" veya "Takip Et" butonu. |
| `DELETE` | `/mywatchlist/remove?symbol={s}` | Kullanıcının izleme listesinden bir coini çıkarır. | **İzleme Listesi**: Silme butonu. |

---

### 🧠 InsightService
**Amaç**: Yapay zeka tarafından oluşturulan günlük piyasa özetlerini ve rejim analizini sunar.
**Base URL**: `/api/Insight`
**Kimlik Doğrulama**: Bearer Token (JWT) gerektirir.

| Metot | Endpoint | Açıklama | Frontend Kullanımı |
| :--- | :--- | :--- | :--- |
| `GET` | `/getdailyinsights` | En son AI tarafından oluşturulan günlük piyasa özetini ve duygu durumunu (sentiment) döndürür. | **Dashboard Başlığı**: "Günlük Özet" kartı. Metin & Duygu durumu rozeti gösterimi. |
| `GET` | `/getmarketregime` | Mevcut piyasa 'Rejimini' (örn: Boğa/Ayı) ve Volatilite istatistiklerini döndürür. | **Dashboard**: "Piyasa Durumu" göstergesi veya ibresi. |

---

### 🎯 RecommendationService
**Amaç**: AI destekli alım-satım sinyalleri, portföy önerileri ve anomali tespiti sağlar.
**Base URL**: `/api/Recommendation`
**Kimlik Doğrulama**: Bearer Token (JWT) gerektirir.

| Metot | Endpoint | Girdiler | Açıklama | Frontend Kullanımı |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/getrecommendations` | `riskProfile` (ops), `watchlist` (bool) | Risk profiline (Muhafazakar, Agresif, Orta) uyan coinleri döndürür. | **"Sizin İçin" Bölümü**: Risk seviyesine göre sekmeli görünüm. |
| `GET` | `/getsignals` | `since` (tarih) | Belirli alım-satım sinyallerini (Giriş, Hedef, Stop Loss) döndürür. Ücretsiz kullanıcılar sınırlı coin görür. | **Sinyal Akışı**: Aktif işlem kurulumları listesi. Ücretsiz kullanıcılar için Premium öğeleri kilitle. |
| `GET` | `/getcoinanomalies` | `since` (tarih) | Tespit edilen fiyat/hacim anomalilerini (Pumps/Dumps) döndürür. | **Uyarı Widget'ı**: "Olağandışı Hareketlilik" bildirimleri. |

---

### 🤖 IRISService & Python Çekirdeği
**Durum**: .NET `IRISService` şu anda boştur (Controller yok).
**Asıl Mantık**: `pythons/iris.py` içinde bulunur.

*   **Chatbot İşlevi**: Kullanıcı sorular sorar ("BTC almalı mıyım?").
*   **Mimari**:
    *   **Frontend**: Sorguyu gönderir -> API (Belirlenecek, şu an CLI/Redis).
    *   **Python**: `iris.py` sorguyu alır -> Yürütmeyi planlar (Web Araması vs DB) -> Cevabı Üretir -> **Redis üzerinden cevabı stream eder**.
    *   **Streaming**: UI, geçerli bir "daktilo" efekti göstermek için Redis'e (veya bir websocket aktarıcısına) abone olmalıdır.

**Frontend İçin Çıkarım**: `IRISService` .NET API boş olduğu için, muhtemelen orada Python katmanına çağrı yapan veya Redis akışına bağlanıp mesajları SignalR veya Supabase Realtime aracılığıyla frontend'e ileten bir controller yazmanız gerekecek.

---

### ⚙️ BackgroundWorker
**Amaç**: Uyarıları tetiklemek için arka plan olaylarını dinler.
**Mantık**:
*   Supabase Realtime'a bağlanır.
*   `coin_anomalies` tablosundaki `INSERT` işlemlerini dinler.
*   **Frontend**: "Toast Bildirimleri" için istemci tarafında (client-side) doğrudan Supabase Realtime'a abone olabilirsiniz, böylece polling (sürekli sorma) yapmanıza gerek kalmaz.

---

### 🐍 Python Backend (`pythons/`)
Operasyonun "Beyni". Bağımsız olarak çalışır (muhtemelen `main.py` döngüsü veya cron ile).

1.  **`main.py`**: Giriş noktası. Koordine eder:
    *   Veri Senkronizasyonu (Fetcher).
    *   Analiz (Piyasa Rejimi, Öneriler).
    *   Sohbet (Iris).
2.  **`iris.py`**: RAG (Retrieval Augmented Generation) motoru.
    *   Hızlı çıkarım için **Groq (Llama 3)** kullanır.
    *   Web araması için **Tavily** kullanır.
    *   Bağlam farkındalığı vardır (Oturum Geçmişi).
3.  **`recommender.py`**: RSI ve Volatilite kurallarına dayalı 3 profil (Muhafazakar/Orta/Agresif) oluşturur.
4.  **`llm_insights.py`**: `InsightService` için metin üretir.

---

## 3. Veritabanı Şeması (Supabase)

Tam detaylar için `migration_fix.sql` dosyasına bakınız. Frontend için önemli tablolar:

*   `crypto_prices`: Grafikler için OHLCV verileri.
*   `recommendations`: Önerilen coinlerin JSON bloğu.
*   `smart_signals`: Yapılandırılmış alım-satım sinyalleri (Giriş/Çıkış).
*   `coin_anomalies`: Uyarılar için olaylar.
*   `daily_insights`: Günlük özet metni.
*   `user_watchlist`: Kullanıcı-Coin ilişkisi.

## 4. Frontend Tasarım Önerileri

1.  **Dashboard Düzeni**:
    *   **Üst**: Günlük Özet (Metin + Duygu Durumu).
    *   **Sol**: Piyasa Rejimi Göstergesi (Vol/Getiri).
    *   **Orta**: Fiyat Grafiği (etkileşimli).
    *   **Sağ**: Sinyal Akışı (Premium vs Ücretsiz görünümü).
2.  **Iris Sohbet**: Yüzen widget veya özel sayfa. **Streaming Text** (Akan metin) desteklemeli.
3.  **Gerçek Zamanlı**: Anlık uyarılar için React içinde `coin_anomalies` tablosunu dinleyen Supabase Client implemente edin.
