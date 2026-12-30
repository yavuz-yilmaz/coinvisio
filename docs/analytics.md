# Analytics modules

Existing Python code in `services/brain/modules/` includes:

- `smart_signals.py` — regression-based forecasts and signal metadata.
- `market_regime.py` — clustering of market return and volatility features.
- `anomaly.py` — Isolation Forest anomaly detection.
- `rl_optimizer.py` — rule-based performance tracking and adaptive selection. It is not a trained reinforcement-learning agent.
- `llm_analyst.py` / `llm_insights.py` — LLM-generated market context summaries.
- `iris.py` — retrieval and streaming support around a configured LLM provider.

The methods are suitable as a software engineering demonstration. The portfolio edition has not reproduced the original live pipeline or independently established predictive performance. No marketing claim, trading signal, or model score in this repo should be treated as validated financial advice.

The fixture dashboard demonstrates presentation and interactions without generating or recommending trades.
