window.FORECAST_TIMELINE = {
  "schema_version": "timeline_v1",
  "generated_at_utc": "2026-12-27T03:35:26Z",
  "no_lookahead": true,
  "range": {
    "start": "2016-03-31",
    "end": "2026-12-26",
    "checkpoint_count": 47
  },
  "annotations": [
    {
      "date": "2018-12-31",
      "label": "2018-19 Calm Baseline"
    },
    {
      "date": "2020-04-30",
      "label": "COVID-19 Shock"
    },
    {
      "date": "2022-09-30",
      "label": "2022 Rate Tightening"
    },
    {
      "date": "2023-03-31",
      "label": "SVB / Bank Stress"
    },
    {
      "date": "2026-12-26",
      "label": "Current Snapshot"
    }
  ],
  "checkpoints": [
    {
      "as_of_date": "2016-03-31",
      "headline": {
        "severity": {
          "value": 59.5,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 86.0
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 30.0
            }
          ]
        },
        "systemic_risk": {
          "value": 26.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 38.7
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 13.5
            }
          ]
        },
        "urgency": {
          "value": 18.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 27.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 9.4
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 4,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 4,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 7
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2016-03-31",
          "current_value": 3.6,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 30.0,
          "systemic_risk": 13.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "low"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2016-03-31",
          "current_value": 12.5396,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 25.3,
          "systemic_risk": 11.4,
          "urgency": 9.4,
          "level_stress": 0.2526,
          "measurement_confidence": "low"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2016-03-31",
          "current_value": 9.185,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 8.0,
          "systemic_risk": 3.2,
          "urgency": 0.0,
          "level_stress": 0.0848,
          "measurement_confidence": "low"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2014-06-01",
          "current_value": 29.5,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 669,
          "severity": 86.0,
          "systemic_risk": 38.7,
          "urgency": 27.1,
          "level_stress": 0.86,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2016-03-31",
      "severity": 59.5,
      "systemic_risk": 26.7,
      "urgency": 18.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 86.0,
          "systemic_risk": 38.7,
          "urgency": 27.1,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 26.4,
          "systemic_risk": 11.8,
          "urgency": 6.9,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 86.0,
          "systemic_risk": 38.7,
          "urgency": 27.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-10": {
          "severity": 30.0,
          "systemic_risk": 13.5,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-11": {
          "severity": 25.3,
          "systemic_risk": 11.4,
          "urgency": 9.4,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 8.0,
          "systemic_risk": 3.2,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2016-06-30",
      "headline": {
        "severity": {
          "value": 47.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 30.0
            }
          ]
        },
        "systemic_risk": {
          "value": 23.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 19.0
            }
          ]
        },
        "urgency": {
          "value": 4.7,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 6.1
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 4.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 4,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 4,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 7
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        9
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2016-06-30",
          "current_value": 3.34,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 30.0,
          "systemic_risk": 19.0,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2016-06-30",
          "current_value": 12.6174,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 23.1,
          "systemic_risk": 10.4,
          "urgency": 6.1,
          "level_stress": 0.2307,
          "measurement_confidence": "medium"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2016-06-30",
          "current_value": 9.183,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 8.0,
          "systemic_risk": 3.3,
          "urgency": 3.1,
          "level_stress": 0.085,
          "measurement_confidence": "medium"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2016-06-30",
      "severity": 47.7,
      "systemic_risk": 23.2,
      "urgency": 4.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        9
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 26.1,
          "systemic_risk": 15.8,
          "urgency": 4.9,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-10": {
          "severity": 30.0,
          "systemic_risk": 19.0,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 23.1,
          "systemic_risk": 10.4,
          "urgency": 6.1,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 8.0,
          "systemic_risk": 3.3,
          "urgency": 3.1,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2016-09-30",
      "headline": {
        "severity": {
          "value": 53.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 49.6
            }
          ]
        },
        "systemic_risk": {
          "value": 24.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 22.3
            }
          ]
        },
        "urgency": {
          "value": 10.9,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 23.6
            },
            {
              "indicator_id": "IND-12",
              "name": "Bank capital adequacy",
              "value": 11.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 4,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 4,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 7
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2016-09-30",
          "current_value": 3.28,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 10.0,
          "systemic_risk": 4.5,
          "urgency": 0.0,
          "level_stress": 0.1,
          "measurement_confidence": "medium"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2016-09-30",
          "current_value": 12.8861,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 49.6,
          "systemic_risk": 22.3,
          "urgency": 23.6,
          "level_stress": 0.4962,
          "measurement_confidence": "medium"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2016-09-30",
          "current_value": 9.161,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 8.2,
          "systemic_risk": 3.7,
          "urgency": 11.1,
          "level_stress": 0.0874,
          "measurement_confidence": "medium"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2016-09-30",
      "severity": 53.4,
      "systemic_risk": 24.0,
      "urgency": 10.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 38.8,
          "systemic_risk": 17.4,
          "urgency": 18.8,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-10": {
          "severity": 10.0,
          "systemic_risk": 4.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 49.6,
          "systemic_risk": 22.3,
          "urgency": 23.6,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 8.2,
          "systemic_risk": 3.7,
          "urgency": 11.1,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2016-12-31",
      "headline": {
        "severity": {
          "value": 54.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 52.0
            }
          ]
        },
        "systemic_risk": {
          "value": 24.6,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 23.4
            }
          ]
        },
        "urgency": {
          "value": 12.0,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 27.4
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 5.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 4,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 4,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 7
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2016-12-31",
          "current_value": 3.3,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 22.5,
          "systemic_risk": 10.1,
          "urgency": 5.2,
          "level_stress": 0.225,
          "measurement_confidence": "medium"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2016-12-31",
          "current_value": 12.9832,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 52.0,
          "systemic_risk": 23.4,
          "urgency": 27.4,
          "level_stress": 0.5205,
          "measurement_confidence": "medium"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2016-12-31",
          "current_value": 9.208,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 7.7,
          "systemic_risk": 3.1,
          "urgency": 3.5,
          "level_stress": 0.0822,
          "measurement_confidence": "medium"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 213,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2016-12-31",
      "severity": 54.9,
      "systemic_risk": 24.6,
      "urgency": 12.0,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 42.2,
          "systemic_risk": 18.9,
          "urgency": 21.3,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-10": {
          "severity": 22.5,
          "systemic_risk": 10.1,
          "urgency": 5.2,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 52.0,
          "systemic_risk": 23.4,
          "urgency": 27.4,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 7.7,
          "systemic_risk": 3.1,
          "urgency": 3.5,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2017-03-31",
      "headline": {
        "severity": {
          "value": 43.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 58.0
            }
          ]
        },
        "systemic_risk": {
          "value": 19.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 26.1
            }
          ]
        },
        "urgency": {
          "value": 6.3,
          "top_contributors": [
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 18.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 10.4
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 5,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 5,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 6
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2017-03-01",
          "current_value": 4.4,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 9.0,
          "systemic_risk": 5.7,
          "urgency": 0.1,
          "level_stress": 0.0901,
          "measurement_confidence": "medium"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2017-03-31",
          "current_value": 3.37,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 58.0,
          "systemic_risk": 26.1,
          "urgency": 18.2,
          "level_stress": 0.58,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2017-03-31",
          "current_value": 13.172,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 45.7,
          "systemic_risk": 20.6,
          "urgency": 10.4,
          "level_stress": 0.4574,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2017-03-31",
          "current_value": 9.21,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 7.7,
          "systemic_risk": 3.1,
          "urgency": 1.2,
          "level_stress": 0.082,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 303,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2017-03-31",
      "severity": 43.1,
      "systemic_risk": 19.8,
      "urgency": 6.3,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 49.7,
          "systemic_risk": 22.3,
          "urgency": 14.9,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 9.0,
          "systemic_risk": 5.7,
          "urgency": 0.1,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 9.0,
          "systemic_risk": 5.7,
          "urgency": 0.1,
          "direction": "improving"
        },
        "IND-10": {
          "severity": 58.0,
          "systemic_risk": 26.1,
          "urgency": 18.2,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 45.7,
          "systemic_risk": 20.6,
          "urgency": 10.4,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 7.7,
          "systemic_risk": 3.1,
          "urgency": 1.2,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2017-06-30",
      "headline": {
        "severity": {
          "value": 39.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 44.2
            }
          ]
        },
        "systemic_risk": {
          "value": 17.5,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 19.9
            }
          ]
        },
        "urgency": {
          "value": 4.2,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 10.8
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 4.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 5,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12"
        ],
        "priority_15_status_counts": {
          "ok": 5,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 6
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14"
        ],
        "priority_with_any_observation_count": 9
      },
      "patterns_triggered": [],
      "patterns_watch_any": [],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2017-06-01",
          "current_value": 4.3,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 11.8,
          "systemic_risk": 5.3,
          "urgency": 0.0,
          "level_stress": 0.1179,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2017-06-30",
          "current_value": 3.26,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.0,
          "systemic_risk": 2.2,
          "urgency": 0.0,
          "level_stress": 0.05,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2017-06-30",
          "current_value": 13.198,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 44.2,
          "systemic_risk": 19.9,
          "urgency": 10.8,
          "level_stress": 0.4417,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2017-06-30",
          "current_value": 9.336,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.4,
          "systemic_risk": 2.6,
          "urgency": 0.0,
          "level_stress": 0.0681,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 394,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2017-06-30",
      "severity": 39.1,
      "systemic_risk": 17.5,
      "urgency": 4.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "financial_system": {
          "severity": 33.9,
          "systemic_risk": 15.2,
          "urgency": 7.9,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 11.8,
          "systemic_risk": 5.3,
          "urgency": 0.0,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 11.8,
          "systemic_risk": 5.3,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-10": {
          "severity": 5.0,
          "systemic_risk": 2.2,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 44.2,
          "systemic_risk": 19.9,
          "urgency": 10.8,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 6.4,
          "systemic_risk": 2.6,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2017-09-30",
      "headline": {
        "severity": {
          "value": 39.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 40.3
            }
          ]
        },
        "systemic_risk": {
          "value": 17.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 18.1
            }
          ]
        },
        "urgency": {
          "value": 6.0,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 15.6
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 6.7
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 6,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 6,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 5
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2017-09-01",
          "current_value": 4.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 27.0,
          "systemic_risk": 12.1,
          "urgency": 6.7,
          "level_stress": 0.2697,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2017-09-30",
          "current_value": 3.19,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2017-09-30",
          "current_value": 13.3125,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 40.3,
          "systemic_risk": 18.1,
          "urgency": 15.6,
          "level_stress": 0.4029,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2017-09-30",
          "current_value": 9.34,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.4,
          "systemic_risk": 2.6,
          "urgency": 2.4,
          "level_stress": 0.0677,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 486,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2017-09-30",
      "severity": 39.8,
      "systemic_risk": 17.4,
      "urgency": 6.0,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 31.0,
          "systemic_risk": 13.9,
          "urgency": 11.8,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 27.0,
          "systemic_risk": 12.1,
          "urgency": 6.7,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 27.0,
          "systemic_risk": 12.1,
          "urgency": 6.7,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 40.3,
          "systemic_risk": 18.1,
          "urgency": 15.6,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 6.4,
          "systemic_risk": 2.6,
          "urgency": 2.4,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2017-12-31",
      "headline": {
        "severity": {
          "value": 48.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 64.4
            }
          ]
        },
        "systemic_risk": {
          "value": 21.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 29.0
            }
          ]
        },
        "urgency": {
          "value": 11.7,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 31.2
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 17.4
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 6,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 6,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 5
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2017-12-01",
          "current_value": 4.1,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 42.4,
          "systemic_risk": 19.1,
          "urgency": 17.4,
          "level_stress": 0.4243,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2017-12-31",
          "current_value": 3.12,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 3.8,
          "systemic_risk": 1.7,
          "urgency": 0.0,
          "level_stress": 0.0375,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2017-12-31",
          "current_value": 13.488,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 64.4,
          "systemic_risk": 29.0,
          "urgency": 31.2,
          "level_stress": 0.6442,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2017-12-31",
          "current_value": 9.289,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.9,
          "systemic_risk": 2.8,
          "urgency": 6.5,
          "level_stress": 0.0733,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 578,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2017-12-31",
      "severity": 48.0,
      "systemic_risk": 21.2,
      "urgency": 11.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 48.7,
          "systemic_risk": 21.9,
          "urgency": 23.7,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 42.4,
          "systemic_risk": 19.1,
          "urgency": 17.4,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 42.4,
          "systemic_risk": 19.1,
          "urgency": 17.4,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 3.8,
          "systemic_risk": 1.7,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 64.4,
          "systemic_risk": 29.0,
          "urgency": 31.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 6.9,
          "systemic_risk": 2.8,
          "urgency": 6.5,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2018-03-31",
      "headline": {
        "severity": {
          "value": 35.6,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 65.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 35.8
            }
          ]
        },
        "systemic_risk": {
          "value": 15.6,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 29.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 16.1
            }
          ]
        },
        "urgency": {
          "value": 2.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 4.5
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 2.9
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 6,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 6,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 5
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2018-03-01",
          "current_value": 4.0,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 13.9,
          "systemic_risk": 6.3,
          "urgency": 2.9,
          "level_stress": 0.1394,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2018-03-31",
          "current_value": 3.11,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 3.3,
          "systemic_risk": 1.5,
          "urgency": 0.0,
          "level_stress": 0.0334,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2018-03-31",
          "current_value": 13.6208,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 35.8,
          "systemic_risk": 16.1,
          "urgency": 0.0,
          "level_stress": 0.3581,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2018-03-31",
          "current_value": 9.308,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.7,
          "systemic_risk": 2.7,
          "urgency": 0.2,
          "level_stress": 0.0712,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2016-06-01",
          "current_value": 31.8,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 668,
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "level_stress": 0.65,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2018-03-31",
      "severity": 35.6,
      "systemic_risk": 15.6,
      "urgency": 2.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 27.6,
          "systemic_risk": 12.4,
          "urgency": 0.1,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 13.9,
          "systemic_risk": 6.3,
          "urgency": 2.9,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 65.0,
          "systemic_risk": 29.2,
          "urgency": 4.5,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "stable"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 13.9,
          "systemic_risk": 6.3,
          "urgency": 2.9,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 3.3,
          "systemic_risk": 1.5,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 35.8,
          "systemic_risk": 16.1,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-12": {
          "severity": 6.7,
          "systemic_risk": 2.7,
          "urgency": 0.2,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2018-06-30",
      "headline": {
        "severity": {
          "value": 14.0,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 26.4
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 20.8
            }
          ]
        },
        "systemic_risk": {
          "value": 5.8,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 9.5
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 9.3
            }
          ]
        },
        "urgency": {
          "value": 2.9,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 8.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 4.6
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 6,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 6,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 5
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 4.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 14.5,
          "systemic_risk": 6.5,
          "urgency": 8.0,
          "level_stress": 0.1455,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2018-06-30",
          "current_value": 3.04,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 3.0,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.03,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2018-06-30",
          "current_value": 13.5601,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.8,
          "systemic_risk": 9.3,
          "urgency": 4.6,
          "level_stress": 0.2077,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2018-06-30",
          "current_value": 9.409,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.6,
          "systemic_risk": 2.3,
          "urgency": 0.1,
          "level_stress": 0.0601,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2018-06-30",
      "severity": 14.0,
      "systemic_risk": 5.8,
      "urgency": 2.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 16.4,
          "systemic_risk": 7.4,
          "urgency": 3.4,
          "scored_indicator_count": 3
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 14.5,
          "systemic_risk": 6.5,
          "urgency": 8.0,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 14.5,
          "systemic_risk": 6.5,
          "urgency": 8.0,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 3.0,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 20.8,
          "systemic_risk": 9.3,
          "urgency": 4.6,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 5.6,
          "systemic_risk": 2.3,
          "urgency": 0.1,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2018-09-30",
      "headline": {
        "severity": {
          "value": 15.9,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 43.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 28.2
            }
          ]
        },
        "systemic_risk": {
          "value": 6.9,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 19.4
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 11.5
            }
          ]
        },
        "urgency": {
          "value": 3.5,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 16.1
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 7.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [
        3
      ],
      "patterns_watch_any": [
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2018-09-01",
          "current_value": 3.7,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 4.1,
          "systemic_risk": 2.6,
          "urgency": 2.1,
          "level_stress": 0.0413,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 3.09,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 8.2,
          "systemic_risk": 3.7,
          "urgency": 7.2,
          "level_stress": 0.0818,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 13.6614,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 43.2,
          "systemic_risk": 19.4,
          "urgency": 16.1,
          "level_stress": 0.4321,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 9.421,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.5,
          "systemic_risk": 2.2,
          "urgency": 1.5,
          "level_stress": 0.0587,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 9.75,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2018-09-30",
      "severity": 15.9,
      "systemic_risk": 6.9,
      "urgency": 3.5,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        3
      ],
      "watch_patterns": [
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 34.4,
          "systemic_risk": 15.3,
          "urgency": 12.1,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 4.1,
          "systemic_risk": 2.6,
          "urgency": 2.1,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 4.1,
          "systemic_risk": 2.6,
          "urgency": 2.1,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 8.2,
          "systemic_risk": 3.7,
          "urgency": 7.2,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 43.2,
          "systemic_risk": 19.4,
          "urgency": 16.1,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 5.5,
          "systemic_risk": 2.2,
          "urgency": 1.5,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2018-12-31",
      "headline": {
        "severity": {
          "value": 21.0,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 53.6
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 28.2
            }
          ]
        },
        "systemic_risk": {
          "value": 10.4,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 25.5
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 24.1
            }
          ]
        },
        "urgency": {
          "value": 3.0,
          "top_contributors": [
            {
              "indicator_id": "IND-12",
              "name": "Bank capital adequacy",
              "value": 8.4
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 8.3
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2018-12-01",
          "current_value": 3.9,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 16.8,
          "systemic_risk": 10.6,
          "urgency": 5.1,
          "level_stress": 0.1679,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2018-12-31",
          "current_value": 3.1,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 12.5,
          "systemic_risk": 10.2,
          "urgency": 0.7,
          "level_stress": 0.125,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2018-12-31",
          "current_value": 13.9567,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 53.6,
          "systemic_risk": 24.1,
          "urgency": 8.3,
          "level_stress": 0.5359,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2018-12-31",
          "current_value": 9.332,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.4,
          "systemic_risk": 2.8,
          "urgency": 8.4,
          "level_stress": 0.0686,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 9.75,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 213,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2018-12-31",
      "severity": 21.0,
      "systemic_risk": 10.4,
      "urgency": 3.0,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 42.2,
          "systemic_risk": 21.6,
          "urgency": 6.8,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 16.8,
          "systemic_risk": 10.6,
          "urgency": 5.1,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 16.8,
          "systemic_risk": 10.6,
          "urgency": 5.1,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 12.5,
          "systemic_risk": 10.2,
          "urgency": 0.7,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 53.6,
          "systemic_risk": 24.1,
          "urgency": 8.3,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 6.4,
          "systemic_risk": 2.8,
          "urgency": 8.4,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2019-03-31",
      "headline": {
        "severity": {
          "value": 14.5,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 31.4
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 28.2
            }
          ]
        },
        "systemic_risk": {
          "value": 6.0,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 14.1
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 11.5
            }
          ]
        },
        "urgency": {
          "value": 0.8,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 2.8
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 0.9
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2019-03-01",
          "current_value": 3.8,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 6.8,
          "systemic_risk": 3.0,
          "urgency": 2.8,
          "level_stress": 0.0675,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2019-03-31",
          "current_value": 3.06,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.9,
          "systemic_risk": 3.1,
          "urgency": 0.0,
          "level_stress": 0.0692,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2019-03-31",
          "current_value": 14.0114,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 31.4,
          "systemic_risk": 14.1,
          "urgency": 0.9,
          "level_stress": 0.3143,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2019-03-31",
          "current_value": 9.392,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.8,
          "systemic_risk": 2.4,
          "urgency": 0.0,
          "level_stress": 0.062,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 9.75,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 303,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2019-03-31",
      "severity": 14.5,
      "systemic_risk": 6.0,
      "urgency": 0.8,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 26.1,
          "systemic_risk": 11.6,
          "urgency": 0.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 6.8,
          "systemic_risk": 3.0,
          "urgency": 2.8,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 6.8,
          "systemic_risk": 3.0,
          "urgency": 2.8,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 6.9,
          "systemic_risk": 3.1,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 31.4,
          "systemic_risk": 14.1,
          "urgency": 0.9,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 5.8,
          "systemic_risk": 2.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2019-06-30",
      "headline": {
        "severity": {
          "value": 17.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 43.0
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 28.2
            }
          ]
        },
        "systemic_risk": {
          "value": 7.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 19.3
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 11.5
            }
          ]
        },
        "urgency": {
          "value": 3.8,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 19.4
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 1.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        4,
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2019-06-01",
          "current_value": 3.6,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 10.2,
          "systemic_risk": 4.6,
          "urgency": 1.5,
          "level_stress": 0.1024,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2019-06-30",
          "current_value": 2.94,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 2.1,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "level_stress": 0.0214,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2019-06-30",
          "current_value": 14.1398,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 43.0,
          "systemic_risk": 19.3,
          "urgency": 19.4,
          "level_stress": 0.4296,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2019-06-30",
          "current_value": 9.426,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.5,
          "systemic_risk": 2.2,
          "urgency": 0.0,
          "level_stress": 0.0582,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2018-09-30",
          "current_value": 9.75,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "low"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 394,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2019-06-30",
      "severity": 17.3,
      "systemic_risk": 7.3,
      "urgency": 3.8,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        4,
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 33.7,
          "systemic_risk": 15.0,
          "urgency": 13.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 10.2,
          "systemic_risk": 4.6,
          "urgency": 1.5,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 10.2,
          "systemic_risk": 4.6,
          "urgency": 1.5,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 2.1,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 43.0,
          "systemic_risk": 19.3,
          "urgency": 19.4,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 5.5,
          "systemic_risk": 2.2,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 0.0,
          "direction": "unknown"
        }
      }
    },
    {
      "as_of_date": "2019-09-30",
      "headline": {
        "severity": {
          "value": 18.8,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 56.8
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 28.2
            }
          ]
        },
        "systemic_risk": {
          "value": 8.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 25.5
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 11.5
            }
          ]
        },
        "urgency": {
          "value": 7.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 20.7
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 13.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2019-09-01",
          "current_value": 3.5,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 6.1,
          "systemic_risk": 3.9,
          "urgency": 2.0,
          "level_stress": 0.0608,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 3.04,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 8.0,
          "systemic_risk": 3.6,
          "urgency": 12.5,
          "level_stress": 0.08,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 14.372,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 56.8,
          "systemic_risk": 25.5,
          "urgency": 20.7,
          "level_stress": 0.5677,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 9.322,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.6,
          "systemic_risk": 3.8,
          "urgency": 12.7,
          "level_stress": 0.0697,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 486,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2019-09-30",
      "severity": 18.8,
      "systemic_risk": 8.3,
      "urgency": 7.3,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 44.0,
          "systemic_risk": 19.7,
          "urgency": 18.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 6.1,
          "systemic_risk": 3.9,
          "urgency": 2.0,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 6.1,
          "systemic_risk": 3.9,
          "urgency": 2.0,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 8.0,
          "systemic_risk": 3.6,
          "urgency": 12.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 56.8,
          "systemic_risk": 25.5,
          "urgency": 20.7,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 6.6,
          "systemic_risk": 3.8,
          "urgency": 12.7,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2019-12-31",
      "headline": {
        "severity": {
          "value": 22.5,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 61.1
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 34.4
            }
          ]
        },
        "systemic_risk": {
          "value": 10.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 27.5
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 15.5
            }
          ]
        },
        "urgency": {
          "value": 8.3,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 24.4
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 21.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 7,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 7,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 10
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2019-12-01",
          "current_value": 3.6,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 15.0,
          "systemic_risk": 9.5,
          "urgency": 3.3,
          "level_stress": 0.1498,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2019-12-31",
          "current_value": 3.15,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 34.4,
          "systemic_risk": 15.5,
          "urgency": 21.0,
          "level_stress": 0.3437,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2019-12-31",
          "current_value": 14.634,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 61.1,
          "systemic_risk": 27.5,
          "urgency": 24.4,
          "level_stress": 0.6112,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2019-12-31",
          "current_value": 9.259,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 7.2,
          "systemic_risk": 2.9,
          "urgency": 3.6,
          "level_stress": 0.0766,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 578,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2019-12-31",
      "severity": 22.5,
      "systemic_risk": 10.3,
      "urgency": 8.3,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 49.8,
          "systemic_risk": 22.2,
          "urgency": 20.8,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 15.0,
          "systemic_risk": 9.5,
          "urgency": 3.3,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 15.0,
          "systemic_risk": 9.5,
          "urgency": 3.3,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 34.4,
          "systemic_risk": 15.5,
          "urgency": 21.0,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 61.1,
          "systemic_risk": 27.5,
          "urgency": 24.4,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 7.2,
          "systemic_risk": 2.9,
          "urgency": 3.6,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-03-31",
      "headline": {
        "severity": {
          "value": 42.6,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 71.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 62.6
            }
          ]
        },
        "systemic_risk": {
          "value": 25.9,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 58.1
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 31.2
            }
          ]
        },
        "urgency": {
          "value": 29.7,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 59.9
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 37.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-03-01",
          "current_value": 4.4,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 71.1,
          "systemic_risk": 58.1,
          "urgency": 59.9,
          "level_stress": 0.7114,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 3.17,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "level_stress": 0.3823,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 15.8817,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "level_stress": 0.6256,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 8.588,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "level_stress": 0.1793,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 183,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 669,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-03-31",
      "severity": 42.6,
      "systemic_risk": 25.9,
      "urgency": 29.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 22.0,
          "systemic_risk": 8.0,
          "urgency": 14.9,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 52.2,
          "systemic_risk": 28.2,
          "urgency": 31.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 71.1,
          "systemic_risk": 58.1,
          "urgency": 59.9,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 18.6,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 71.1,
          "systemic_risk": 58.1,
          "urgency": 59.9,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-04-30",
      "headline": {
        "severity": {
          "value": 41.8,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 74.3
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 62.6
            }
          ]
        },
        "systemic_risk": {
          "value": 25.9,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 60.7
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 31.2
            }
          ]
        },
        "urgency": {
          "value": 23.2,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 52.3
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 37.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-04-01",
          "current_value": 14.8,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 74.3,
          "systemic_risk": 60.7,
          "urgency": 52.3,
          "level_stress": 0.7433,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 3.17,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "level_stress": 0.3823,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 15.8817,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "level_stress": 0.6256,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 8.588,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "level_stress": 0.1793,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 213,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 699,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-04-30",
      "severity": 41.8,
      "systemic_risk": 25.9,
      "urgency": 23.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 16.7,
          "systemic_risk": 6.1,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 52.2,
          "systemic_risk": 28.2,
          "urgency": 31.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 74.3,
          "systemic_risk": 60.7,
          "urgency": 52.3,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 19.8,
          "systemic_risk": 7.1,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 74.3,
          "systemic_risk": 60.7,
          "urgency": 52.3,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-05-31",
      "headline": {
        "severity": {
          "value": 55.2,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 75.7
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 71.9
            }
          ]
        },
        "systemic_risk": {
          "value": 30.4,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 58.7
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 31.2
            }
          ]
        },
        "urgency": {
          "value": 33.9,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 59.5
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 37.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-05-01",
          "current_value": 13.2,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 71.9,
          "systemic_risk": 58.7,
          "urgency": 35.8,
          "level_stress": 0.7193,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 3.17,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "level_stress": 0.3823,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 15.8817,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "level_stress": 0.6256,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-03-31",
          "current_value": 8.588,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "level_stress": 0.1793,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 244,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 730,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-05-31",
      "severity": 55.2,
      "systemic_risk": 30.4,
      "urgency": 33.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 61.4,
          "systemic_risk": 22.1,
          "urgency": 47.6,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 52.2,
          "systemic_risk": 28.2,
          "urgency": 31.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 71.9,
          "systemic_risk": 58.7,
          "urgency": 35.8,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 75.7,
          "systemic_risk": 27.1,
          "urgency": 59.5,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 71.9,
          "systemic_risk": 58.7,
          "urgency": 35.8,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 38.2,
          "systemic_risk": 31.2,
          "urgency": 12.0,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 62.6,
          "systemic_risk": 28.2,
          "urgency": 37.1,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 16.9,
          "systemic_risk": 10.3,
          "urgency": 27.9,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-06-30",
      "headline": {
        "severity": {
          "value": 54.2,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 77.7
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 69.8
            }
          ]
        },
        "systemic_risk": {
          "value": 25.7,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 44.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 27.9
            }
          ]
        },
        "urgency": {
          "value": 20.4,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 30.4
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 26.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-06-01",
          "current_value": 11.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 69.8,
          "systemic_risk": 44.2,
          "urgency": 30.4,
          "level_stress": 0.6981,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-06-30",
          "current_value": 2.61,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.7,
          "systemic_risk": 1.4,
          "urgency": 0.0,
          "level_stress": 0.0167,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-06-30",
          "current_value": 17.0683,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 62.0,
          "systemic_risk": 27.9,
          "urgency": 26.0,
          "level_stress": 0.6198,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-06-30",
          "current_value": 8.398,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.1,
          "systemic_risk": 12.3,
          "urgency": 21.5,
          "level_stress": 0.2142,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2019-09-30",
          "current_value": 10.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 274,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 760,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-06-30",
      "severity": 54.2,
      "systemic_risk": 25.7,
      "urgency": 20.4,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 63.0,
          "systemic_risk": 22.6,
          "urgency": 16.4,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 48.4,
          "systemic_risk": 23.4,
          "urgency": 21.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 69.8,
          "systemic_risk": 44.2,
          "urgency": 30.4,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 77.7,
          "systemic_risk": 27.8,
          "urgency": 20.5,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 69.8,
          "systemic_risk": 44.2,
          "urgency": 30.4,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 1.7,
          "systemic_risk": 1.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 62.0,
          "systemic_risk": 27.9,
          "urgency": 26.0,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 20.1,
          "systemic_risk": 12.3,
          "urgency": 21.5,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 13.0,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-09-30",
      "headline": {
        "severity": {
          "value": 43.8,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 64.8
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 63.9
            }
          ]
        },
        "systemic_risk": {
          "value": 18.3,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 29.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 28.8
            }
          ]
        },
        "urgency": {
          "value": 14.1,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 30.7
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 24.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        4
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-09-01",
          "current_value": 7.8,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 64.8,
          "systemic_risk": 29.1,
          "urgency": 24.2,
          "level_stress": 0.6475,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 2.43,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.6,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "level_stress": 0.0158,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 17.2177,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 63.9,
          "systemic_risk": 28.8,
          "urgency": 30.7,
          "level_stress": 0.6389,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 8.554,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 17.8,
          "systemic_risk": 9.5,
          "urgency": 16.6,
          "level_stress": 0.1897,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 10.08,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 852,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-09-30",
      "severity": 43.8,
      "systemic_risk": 18.3,
      "urgency": 14.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        4
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 32.9,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 49.5,
          "systemic_risk": 22.4,
          "urgency": 23.1,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 64.8,
          "systemic_risk": 29.1,
          "urgency": 24.2,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 40.1,
          "systemic_risk": 14.3,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 64.8,
          "systemic_risk": 29.1,
          "urgency": 24.2,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 1.6,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 63.9,
          "systemic_risk": 28.8,
          "urgency": 30.7,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 17.8,
          "systemic_risk": 9.5,
          "urgency": 16.6,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 12.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2020-12-31",
      "headline": {
        "severity": {
          "value": 53.0,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 82.9
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 61.0
            }
          ]
        },
        "systemic_risk": {
          "value": 21.5,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 29.7
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 27.4
            }
          ]
        },
        "urgency": {
          "value": 29.9,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 82.8
            },
            {
              "indicator_id": "IND-12",
              "name": "Bank capital adequacy",
              "value": 25.7
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2020-12-01",
          "current_value": 6.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 60.7,
          "systemic_risk": 27.3,
          "urgency": 14.4,
          "level_stress": 0.6072,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2020-12-31",
          "current_value": 2.33,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.5,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "level_stress": 0.015,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2020-12-31",
          "current_value": 17.9264,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 61.0,
          "systemic_risk": 27.4,
          "urgency": 23.2,
          "level_stress": 0.6098,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2020-12-31",
          "current_value": 8.486,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 19.1,
          "systemic_risk": 10.8,
          "urgency": 25.7,
          "level_stress": 0.203,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 10.08,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 944,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2020-12-31",
      "severity": 53.0,
      "systemic_risk": 21.5,
      "urgency": 29.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 67.2,
          "systemic_risk": 24.1,
          "urgency": 66.2,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 47.6,
          "systemic_risk": 21.5,
          "urgency": 20.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 60.7,
          "systemic_risk": 27.3,
          "urgency": 14.4,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 82.9,
          "systemic_risk": 29.7,
          "urgency": 82.8,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 60.7,
          "systemic_risk": 27.3,
          "urgency": 14.4,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 1.5,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 61.0,
          "systemic_risk": 27.4,
          "urgency": 23.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 19.1,
          "systemic_risk": 10.8,
          "urgency": 25.7,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2021-03-31",
      "headline": {
        "severity": {
          "value": 51.1,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 82.9
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 56.6
            }
          ]
        },
        "systemic_risk": {
          "value": 20.6,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 29.7
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 25.5
            }
          ]
        },
        "urgency": {
          "value": 12.8,
          "top_contributors": [
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 29.1
            },
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 13.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 8,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 8,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 3
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2021-03-01",
          "current_value": 6.1,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 56.6,
          "systemic_risk": 25.5,
          "urgency": 13.2,
          "level_stress": 0.5664,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2021-03-31",
          "current_value": 2.29,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.4,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "level_stress": 0.0143,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2021-03-31",
          "current_value": 18.5567,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 55.8,
          "systemic_risk": 25.1,
          "urgency": 8.8,
          "level_stress": 0.558,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2021-03-31",
          "current_value": 8.48,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.0,
          "systemic_risk": 8.1,
          "urgency": 5.2,
          "level_stress": 0.2124,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 10.08,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 1034,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        }
      },
      "date": "2021-03-31",
      "severity": 51.1,
      "systemic_risk": 20.6,
      "urgency": 12.8,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 67.2,
          "systemic_risk": 24.1,
          "urgency": 23.3,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 44.0,
          "systemic_risk": 19.6,
          "urgency": 6.7,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "scored_indicator_count": 0
        },
        "household_and_business_economy": {
          "severity": 56.6,
          "systemic_risk": 25.5,
          "urgency": 13.2,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 82.9,
          "systemic_risk": 29.7,
          "urgency": 29.1,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "improving"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 56.6,
          "systemic_risk": 25.5,
          "urgency": 13.2,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 1.4,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 55.8,
          "systemic_risk": 25.1,
          "urgency": 8.8,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 20.0,
          "systemic_risk": 8.1,
          "urgency": 5.2,
          "direction": "stable"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 11.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2021-06-30",
      "headline": {
        "severity": {
          "value": 41.7,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 60.2
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 56.4
            }
          ]
        },
        "systemic_risk": {
          "value": 19.5,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 33.8
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 27.1
            }
          ]
        },
        "urgency": {
          "value": 10.0,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 26.7
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 14.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 9,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 9,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 2
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        3,
        7
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2021-06-01",
          "current_value": 5.9,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 53.4,
          "systemic_risk": 33.8,
          "urgency": 11.9,
          "level_stress": 0.5341,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2021-06-30",
          "current_value": 2.06,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.4,
          "systemic_risk": 1.1,
          "urgency": 0.0,
          "level_stress": 0.0136,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2021-06-30",
          "current_value": 18.8281,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 60.2,
          "systemic_risk": 27.1,
          "urgency": 26.7,
          "level_stress": 0.602,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2021-06-30",
          "current_value": 8.572,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 18.4,
          "systemic_risk": 7.5,
          "urgency": 0.1,
          "level_stress": 0.1954,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "source_unavailable",
          "observation_date": null,
          "current_value": null,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": null,
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "level_stress": null,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2020-09-30",
          "current_value": 10.08,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 0.0,
          "level_stress": 0.3,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 1125,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2021-04-01",
          "current_value": 24.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 90,
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "level_stress": 0.6,
          "measurement_confidence": "low"
        }
      },
      "date": "2021-06-30",
      "severity": 41.7,
      "systemic_risk": 19.5,
      "urgency": 10.0,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        3,
        7
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 25.5,
          "systemic_risk": 9.2,
          "urgency": 11.6,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 46.9,
          "systemic_risk": 22.4,
          "urgency": 18.7,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 53.4,
          "systemic_risk": 33.8,
          "urgency": 11.9,
          "scored_indicator_count": 1
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 30.8,
          "systemic_risk": 11.0,
          "urgency": 14.5,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 53.4,
          "systemic_risk": 33.8,
          "urgency": 11.9,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 1.4,
          "systemic_risk": 1.1,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 60.2,
          "systemic_risk": 27.1,
          "urgency": 26.7,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 18.4,
          "systemic_risk": 7.5,
          "urgency": 0.1,
          "direction": "improving"
        },
        "IND-13": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 28.2,
          "systemic_risk": 25.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 26.4,
          "systemic_risk": 9.5,
          "urgency": 3.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2021-09-30",
      "headline": {
        "severity": {
          "value": 45.2,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 67.5
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 58.0
            }
          ]
        },
        "systemic_risk": {
          "value": 19.9,
          "top_contributors": [
            {
              "indicator_id": "IND-09",
              "name": "Unemployment and real wage growth",
              "value": 31.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 26.1
            }
          ]
        },
        "urgency": {
          "value": 13.8,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 52.0
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 14.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        3
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2021-09-01",
          "current_value": 4.7,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 48.9,
          "systemic_risk": 31.0,
          "urgency": 5.7,
          "level_stress": 0.4889,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 1.94,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.3,
          "systemic_risk": 0.8,
          "urgency": 0.0,
          "level_stress": 0.013,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 19.2661,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 58.0,
          "systemic_risk": 26.1,
          "urgency": 10.9,
          "level_stress": 0.5797,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 8.569,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 18.7,
          "systemic_risk": 7.6,
          "urgency": 5.0,
          "level_stress": 0.1986,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 8.71,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "level_stress": 0.075,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 1217,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2021-04-01",
          "current_value": 24.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "level_stress": 0.6,
          "measurement_confidence": "low"
        }
      },
      "date": "2021-09-30",
      "severity": 45.2,
      "systemic_risk": 19.9,
      "urgency": 13.8,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        3
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 25.5,
          "systemic_risk": 9.2,
          "urgency": 11.6,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 43.3,
          "systemic_risk": 19.8,
          "urgency": 8.1,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 43.9,
          "systemic_risk": 27.2,
          "urgency": 4.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 30.8,
          "systemic_risk": 11.0,
          "urgency": 14.5,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 48.9,
          "systemic_risk": 31.0,
          "urgency": 5.7,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.3,
          "systemic_risk": 0.8,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 58.0,
          "systemic_risk": 26.1,
          "urgency": 10.9,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 18.7,
          "systemic_risk": 7.6,
          "urgency": 5.0,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2021-12-31",
      "headline": {
        "severity": {
          "value": 40.6,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 67.5
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 56.4
            }
          ]
        },
        "systemic_risk": {
          "value": 16.6,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 24.7
            },
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 24.1
            }
          ]
        },
        "urgency": {
          "value": 15.0,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 52.0
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 22.7
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2021-12-01",
          "current_value": 3.9,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 18.5,
          "systemic_risk": 11.7,
          "urgency": 2.8,
          "level_stress": 0.1853,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2021-12-31",
          "current_value": 1.87,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.2,
          "systemic_risk": 0.8,
          "urgency": 0.0,
          "level_stress": 0.0125,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2021-12-31",
          "current_value": 19.8168,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 54.9,
          "systemic_risk": 24.7,
          "urgency": 22.7,
          "level_stress": 0.5485,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2021-12-31",
          "current_value": 8.49,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.1,
          "systemic_risk": 8.2,
          "urgency": 6.5,
          "level_stress": 0.2137,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 8.71,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "level_stress": 0.075,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 1309,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2021-04-01",
          "current_value": 24.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 274,
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "level_stress": 0.6,
          "measurement_confidence": "low"
        }
      },
      "date": "2021-12-31",
      "severity": 40.6,
      "systemic_risk": 16.6,
      "urgency": 15.0,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 25.5,
          "systemic_risk": 9.2,
          "urgency": 11.6,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 41.3,
          "systemic_risk": 18.8,
          "urgency": 16.5,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 22.9,
          "systemic_risk": 11.8,
          "urgency": 2.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 30.8,
          "systemic_risk": 11.0,
          "urgency": 14.5,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 18.5,
          "systemic_risk": 11.7,
          "urgency": 2.8,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.2,
          "systemic_risk": 0.8,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 54.9,
          "systemic_risk": 24.7,
          "urgency": 22.7,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 20.1,
          "systemic_risk": 8.2,
          "urgency": 6.5,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2022-03-31",
      "headline": {
        "severity": {
          "value": 40.6,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 67.5
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 56.4
            }
          ]
        },
        "systemic_risk": {
          "value": 16.9,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 24.1
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 22.9
            }
          ]
        },
        "urgency": {
          "value": 13.6,
          "top_contributors": [
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 52.0
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 14.3
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        2,
        7,
        9
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2022-03-01",
          "current_value": 3.7,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 16.2,
          "systemic_risk": 10.2,
          "urgency": 2.2,
          "level_stress": 0.1616,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2022-03-31",
          "current_value": 1.83,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.2,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "level_stress": 0.012,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2022-03-31",
          "current_value": 20.0381,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 50.1,
          "systemic_risk": 22.6,
          "urgency": 5.4,
          "level_stress": 0.5013,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2022-03-31",
          "current_value": 8.415,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 23.3,
          "systemic_risk": 9.5,
          "urgency": 13.7,
          "level_stress": 0.2484,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 24.0,
          "systemic_risk": 13.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 8.71,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "level_stress": 0.075,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2018-06-01",
          "current_value": 33.9,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 1399,
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "level_stress": 0.0428,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2021-04-01",
          "current_value": 24.0,
          "direction": "unknown",
          "is_stale": false,
          "data_age_days": 364,
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "level_stress": 0.6,
          "measurement_confidence": "low"
        }
      },
      "date": "2022-03-31",
      "severity": 40.6,
      "systemic_risk": 16.9,
      "urgency": 13.6,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        2,
        7,
        9
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 28.5,
          "systemic_risk": 10.3,
          "urgency": 11.4,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 38.2,
          "systemic_risk": 17.5,
          "urgency": 10.1,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 22.4,
          "systemic_risk": 13.1,
          "urgency": 1.8,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 4.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 34.6,
          "systemic_risk": 12.4,
          "urgency": 14.3,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 56.4,
          "systemic_risk": 22.9,
          "urgency": 2.7,
          "direction": "unknown"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 16.2,
          "systemic_risk": 10.2,
          "urgency": 2.2,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.2,
          "systemic_risk": 1.0,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 50.1,
          "systemic_risk": 22.6,
          "urgency": 5.4,
          "direction": "improving"
        },
        "IND-12": {
          "severity": 23.3,
          "systemic_risk": 9.5,
          "urgency": 13.7,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 13.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2022-06-30",
      "headline": {
        "severity": {
          "value": 57.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 67.5
            }
          ]
        },
        "systemic_risk": {
          "value": 27.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 27.3
            }
          ]
        },
        "urgency": {
          "value": 35.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 52.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        2,
        4,
        5,
        7,
        9
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 3.6,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 25.2,
          "systemic_risk": 16.0,
          "urgency": 5.8,
          "level_stress": 0.252,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2022-06-30",
          "current_value": 1.81,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.1,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "level_stress": 0.0115,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2022-06-30",
          "current_value": 19.6768,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 53.4,
          "systemic_risk": 24.0,
          "urgency": 20.2,
          "level_stress": 0.5344,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2022-06-30",
          "current_value": 8.607,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 21.7,
          "systemic_risk": 8.8,
          "urgency": 5.1,
          "level_stress": 0.2311,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 273,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 8.71,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "level_stress": 0.075,
          "measurement_confidence": "medium"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 60,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2022-06-30",
      "severity": 57.7,
      "systemic_risk": 27.7,
      "urgency": 35.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        2,
        4,
        5,
        7,
        9
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 84.4,
          "systemic_risk": 47.0,
          "urgency": 73.6,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 40.4,
          "systemic_risk": 18.4,
          "urgency": 14.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 25.0,
          "systemic_risk": 16.0,
          "urgency": 4.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 57.2,
          "systemic_risk": 20.5,
          "urgency": 3.8,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 25.2,
          "systemic_risk": 16.0,
          "urgency": 5.8,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.1,
          "systemic_risk": 0.9,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 53.4,
          "systemic_risk": 24.0,
          "urgency": 20.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 21.7,
          "systemic_risk": 8.8,
          "urgency": 5.1,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 7.0,
          "systemic_risk": 6.4,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2022-09-30",
      "headline": {
        "severity": {
          "value": 56.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 67.5
            }
          ]
        },
        "systemic_risk": {
          "value": 26.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 27.3
            }
          ]
        },
        "urgency": {
          "value": 34.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-15",
              "name": "Charitable giving and volunteerism",
              "value": 52.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        2,
        4,
        5,
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2022-09-01",
          "current_value": 3.5,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 13.9,
          "systemic_risk": 8.8,
          "urgency": 1.5,
          "level_stress": 0.1394,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 1.64,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.1,
          "systemic_risk": 0.7,
          "urgency": 0.0,
          "level_stress": 0.0111,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 19.4655,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 56.4,
          "systemic_risk": 25.4,
          "urgency": 18.0,
          "level_stress": 0.5637,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 8.747,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 21.6,
          "systemic_risk": 8.8,
          "urgency": 7.2,
          "level_stress": 0.2295,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 365,
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 9.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.9,
          "systemic_risk": 15.3,
          "urgency": 15.1,
          "level_stress": 0.18,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 152,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2022-09-30",
      "severity": 56.8,
      "systemic_risk": 26.8,
      "urgency": 34.4,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        2,
        4,
        5,
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 80.6,
          "systemic_risk": 45.6,
          "urgency": 72.9,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 43.4,
          "systemic_risk": 20.3,
          "urgency": 14.8,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 22.0,
          "systemic_risk": 11.2,
          "urgency": 1.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 38.1,
          "systemic_risk": 13.6,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 13.9,
          "systemic_risk": 8.8,
          "urgency": 1.5,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.1,
          "systemic_risk": 0.7,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 56.4,
          "systemic_risk": 25.4,
          "urgency": 18.0,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 21.6,
          "systemic_risk": 8.8,
          "urgency": 7.2,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 16.9,
          "systemic_risk": 15.3,
          "urgency": 15.1,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 52.0,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2022-12-31",
      "headline": {
        "severity": {
          "value": 56.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 80.3
            }
          ]
        },
        "systemic_risk": {
          "value": 26.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 28.7
            }
          ]
        },
        "urgency": {
          "value": 30.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-03",
              "name": "Violent crime and public safety",
              "value": 47.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        2,
        5,
        8
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2022-12-01",
          "current_value": 3.5,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 13.0,
          "systemic_risk": 8.2,
          "urgency": 0.6,
          "level_stress": 0.1295,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2022-12-31",
          "current_value": 1.41,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 1.1,
          "systemic_risk": 0.5,
          "urgency": 0.0,
          "level_stress": 0.0107,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2022-12-31",
          "current_value": 19.3269,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 37.8,
          "systemic_risk": 17.0,
          "urgency": 7.2,
          "level_stress": 0.378,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2022-12-31",
          "current_value": 8.843,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 19.4,
          "systemic_risk": 7.9,
          "urgency": 3.3,
          "level_stress": 0.2063,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 457,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 9.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "level_stress": 0.18,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 213,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 244,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2022-12-31",
      "severity": 56.2,
      "systemic_risk": 26.8,
      "urgency": 30.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        2,
        5,
        8
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 89.0,
          "systemic_risk": 48.6,
          "urgency": 82.3,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 30.2,
          "systemic_risk": 13.4,
          "urgency": 11.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 21.8,
          "systemic_risk": 14.3,
          "urgency": 0.5,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 80.3,
          "systemic_risk": 28.7,
          "urgency": 47.2,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 13.0,
          "systemic_risk": 8.2,
          "urgency": 0.6,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 1.1,
          "systemic_risk": 0.5,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-11": {
          "severity": 37.8,
          "systemic_risk": 17.0,
          "urgency": 7.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 19.4,
          "systemic_risk": 7.9,
          "urgency": 3.3,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2023-03-31",
      "headline": {
        "severity": {
          "value": 58.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 77.5
            }
          ]
        },
        "systemic_risk": {
          "value": 28.3,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 34.9
            }
          ]
        },
        "urgency": {
          "value": 34.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 56.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [
        4
      ],
      "patterns_watch_any": [
        1,
        2,
        3,
        5,
        8,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2023-03-01",
          "current_value": 3.5,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 18.4,
          "systemic_risk": 11.7,
          "urgency": 0.2,
          "level_stress": 0.1844,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 1.46,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 3.1,
          "systemic_risk": 1.4,
          "urgency": 7.1,
          "level_stress": 0.031,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 18.8537,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 77.5,
          "systemic_risk": 34.9,
          "urgency": 56.1,
          "level_stress": 0.7749,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 8.827,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 18.3,
          "systemic_risk": 7.5,
          "urgency": 2.5,
          "level_stress": 0.1951,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 547,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 9.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "level_stress": 0.18,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 303,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 334,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2023-03-31",
      "severity": 58.8,
      "systemic_risk": 28.3,
      "urgency": 34.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        4
      ],
      "watch_patterns": [
        1,
        2,
        3,
        5,
        8,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 76.3,
          "systemic_risk": 44.1,
          "urgency": 74.3,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 58.1,
          "systemic_risk": 26.0,
          "urgency": 41.7,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 22.9,
          "systemic_risk": 15.0,
          "urgency": 0.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 16.6,
          "systemic_risk": 6.0,
          "urgency": 7.1,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 18.4,
          "systemic_risk": 11.7,
          "urgency": 0.2,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 3.1,
          "systemic_risk": 1.4,
          "urgency": 7.1,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 77.5,
          "systemic_risk": 34.9,
          "urgency": 56.1,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 18.3,
          "systemic_risk": 7.5,
          "urgency": 2.5,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2023-05-31",
      "headline": {
        "severity": {
          "value": 60.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 76.2
            }
          ]
        },
        "systemic_risk": {
          "value": 29.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 34.3
            }
          ]
        },
        "urgency": {
          "value": 35.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 54.8
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [
        4
      ],
      "patterns_watch_any": [
        1,
        2,
        3,
        5,
        8,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2023-05-01",
          "current_value": 3.6,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 19.0,
          "systemic_risk": 12.0,
          "urgency": 0.9,
          "level_stress": 0.1898,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 1.46,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 3.1,
          "systemic_risk": 1.4,
          "urgency": 7.1,
          "level_stress": 0.031,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 18.8537,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 76.2,
          "systemic_risk": 34.3,
          "urgency": 54.8,
          "level_stress": 0.7624,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2023-03-31",
          "current_value": 8.827,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 61,
          "severity": 18.3,
          "systemic_risk": 7.5,
          "urgency": 2.5,
          "level_stress": 0.1951,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 608,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 9.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 243,
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "level_stress": 0.18,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 364,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 395,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2023-05-31",
      "severity": 60.8,
      "systemic_risk": 29.0,
      "urgency": 35.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        4
      ],
      "watch_patterns": [
        1,
        2,
        3,
        5,
        8,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 85.0,
          "systemic_risk": 47.2,
          "urgency": 75.7,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 57.2,
          "systemic_risk": 25.6,
          "urgency": 40.8,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 23.0,
          "systemic_risk": 15.0,
          "urgency": 0.7,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 60.4,
          "systemic_risk": 21.6,
          "urgency": 14.1,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 19.0,
          "systemic_risk": 12.0,
          "urgency": 0.9,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 3.1,
          "systemic_risk": 1.4,
          "urgency": 7.1,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 76.2,
          "systemic_risk": 34.3,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 18.3,
          "systemic_risk": 7.5,
          "urgency": 2.5,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2023-06-30",
      "headline": {
        "severity": {
          "value": 59.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 72.1
            }
          ]
        },
        "systemic_risk": {
          "value": 27.5,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 32.5
            }
          ]
        },
        "urgency": {
          "value": 31.3,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.1
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 34.4
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [
        4
      ],
      "patterns_watch_any": [
        1,
        2
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2023-06-01",
          "current_value": 3.6,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 22.2,
          "systemic_risk": 10.0,
          "urgency": 0.2,
          "level_stress": 0.2217,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2023-06-30",
          "current_value": 1.47,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 5.0,
          "systemic_risk": 2.2,
          "urgency": 0.3,
          "level_stress": 0.05,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2023-06-30",
          "current_value": 18.7565,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 72.1,
          "systemic_risk": 32.5,
          "urgency": 34.4,
          "level_stress": 0.7212,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2023-06-30",
          "current_value": 8.958,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.7,
          "systemic_risk": 6.8,
          "urgency": 0.0,
          "level_stress": 0.1776,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 638,
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2022-09-30",
          "current_value": 9.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "level_stress": 0.18,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 394,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2022-05-01",
          "current_value": 20.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 425,
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "level_stress": 0.7143,
          "measurement_confidence": "medium"
        }
      },
      "date": "2023-06-30",
      "severity": 59.0,
      "systemic_risk": 27.5,
      "urgency": 31.3,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        4
      ],
      "watch_patterns": [
        1,
        2
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 79.5,
          "systemic_risk": 45.2,
          "urgency": 72.9,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 54.3,
          "systemic_risk": 24.3,
          "urgency": 25.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 23.6,
          "systemic_risk": 11.4,
          "urgency": 0.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 91.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 32.6,
          "systemic_risk": 11.7,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 67.1,
          "systemic_risk": 27.3,
          "urgency": 25.9,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 22.2,
          "systemic_risk": 10.0,
          "urgency": 0.2,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 5.0,
          "systemic_risk": 2.2,
          "urgency": 0.3,
          "direction": "stable"
        },
        "IND-11": {
          "severity": 72.1,
          "systemic_risk": 32.5,
          "urgency": 34.4,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 16.7,
          "systemic_risk": 6.8,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 11.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 16.9,
          "systemic_risk": 6.9,
          "urgency": 15.1,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 67.5,
          "systemic_risk": 24.1,
          "urgency": 18.1,
          "direction": "deteriorating"
        }
      }
    },
    {
      "as_of_date": "2023-09-30",
      "headline": {
        "severity": {
          "value": 58.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 83.0
            }
          ]
        },
        "systemic_risk": {
          "value": 28.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 33.8
            }
          ]
        },
        "urgency": {
          "value": 28.1,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 64.8
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 58.8
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        3,
        4,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2023-09-01",
          "current_value": 3.7,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 18.6,
          "systemic_risk": 11.8,
          "urgency": 0.2,
          "level_stress": 0.1863,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 1.62,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 6.8,
          "systemic_risk": 4.3,
          "urgency": 7.5,
          "level_stress": 0.0677,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 18.6661,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 61.6,
          "systemic_risk": 27.7,
          "urgency": 34.2,
          "level_stress": 0.6157,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 9.086,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 15.4,
          "systemic_risk": 6.3,
          "urgency": 0.5,
          "level_stress": 0.1639,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 730,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 14.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "level_stress": 0.8834,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 486,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "level_stress": 0.9125,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2023-09-01",
          "current_value": 16.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "level_stress": 0.8214,
          "measurement_confidence": "medium"
        }
      },
      "date": "2023-09-30",
      "severity": 58.9,
      "systemic_risk": 28.1,
      "urgency": 28.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        3,
        4,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 77.3,
          "systemic_risk": 44.4,
          "urgency": 25.7,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 66.5,
          "systemic_risk": 27.5,
          "urgency": 49.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 22.9,
          "systemic_risk": 15.0,
          "urgency": 0.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 21.6,
          "systemic_risk": 7.7,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 18.6,
          "systemic_risk": 11.8,
          "urgency": 0.2,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 6.8,
          "systemic_risk": 4.3,
          "urgency": 7.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 61.6,
          "systemic_risk": 27.7,
          "urgency": 34.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 15.4,
          "systemic_risk": 6.3,
          "urgency": 0.5,
          "direction": "improving"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2023-12-31",
      "headline": {
        "severity": {
          "value": 60.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 83.0
            }
          ]
        },
        "systemic_risk": {
          "value": 28.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 33.8
            }
          ]
        },
        "urgency": {
          "value": 29.7,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 64.8
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 58.8
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 11
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        3,
        4,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2023-12-01",
          "current_value": 3.8,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 19.1,
          "systemic_risk": 12.1,
          "urgency": 0.8,
          "level_stress": 0.1912,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2023-12-31",
          "current_value": 1.74,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 10.3,
          "systemic_risk": 6.5,
          "urgency": 5.5,
          "level_stress": 0.1031,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2023-12-31",
          "current_value": 18.9317,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 45.1,
          "systemic_risk": 20.3,
          "urgency": 25.5,
          "level_stress": 0.4507,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2023-12-31",
          "current_value": 8.933,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.6,
          "systemic_risk": 6.7,
          "urgency": 8.3,
          "level_stress": 0.1764,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 822,
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 14.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "level_stress": 0.8834,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 578,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "level_stress": 0.9125,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2023-09-01",
          "current_value": 16.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "level_stress": 0.8214,
          "measurement_confidence": "medium"
        }
      },
      "date": "2023-12-31",
      "severity": 60.0,
      "systemic_risk": 28.9,
      "urgency": 29.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        3,
        4,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 82.7,
          "systemic_risk": 46.4,
          "urgency": 31.7,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 65.3,
          "systemic_risk": 27.0,
          "urgency": 49.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 23.0,
          "systemic_risk": 16.7,
          "urgency": 0.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 48.6,
          "systemic_risk": 17.4,
          "urgency": 30.0,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 19.1,
          "systemic_risk": 12.1,
          "urgency": 0.8,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 10.3,
          "systemic_risk": 6.5,
          "urgency": 5.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 45.1,
          "systemic_risk": 20.3,
          "urgency": 25.5,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 16.6,
          "systemic_risk": 6.7,
          "urgency": 8.3,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2024-03-31",
      "headline": {
        "severity": {
          "value": 58.5,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 91.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 83.0
            }
          ]
        },
        "systemic_risk": {
          "value": 35.0,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 75.1
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 53.6
            }
          ]
        },
        "urgency": {
          "value": 28.2,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 64.8
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 58.8
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [
        9
      ],
      "patterns_watch_any": [
        1,
        3,
        6,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2024-03-01",
          "current_value": 3.9,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 26.4,
          "systemic_risk": 21.5,
          "urgency": 3.3,
          "level_stress": 0.2637,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2024-03-31",
          "current_value": 1.83,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 14.5,
          "systemic_risk": 11.9,
          "urgency": 7.3,
          "level_stress": 0.1454,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2024-03-31",
          "current_value": 19.1139,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 24.6,
          "systemic_risk": 11.1,
          "urgency": 1.9,
          "level_stress": 0.246,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2024-03-31",
          "current_value": 8.935,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.6,
          "systemic_risk": 6.8,
          "urgency": 0.8,
          "level_stress": 0.1766,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 913,
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 14.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 183,
          "severity": 83.0,
          "systemic_risk": 75.1,
          "urgency": 64.8,
          "level_stress": 0.8834,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2022-06-01",
          "current_value": 26.5,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 669,
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "level_stress": 0.9125,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2023-09-01",
          "current_value": 16.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 212,
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "level_stress": 0.8214,
          "measurement_confidence": "medium"
        }
      },
      "date": "2024-03-31",
      "severity": 58.5,
      "systemic_risk": 35.0,
      "urgency": 28.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        9
      ],
      "watch_patterns": [
        1,
        3,
        6,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.5,
          "systemic_risk": 44.4,
          "urgency": 26.5,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 63.7,
          "systemic_risk": 55.5,
          "urgency": 46.4,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 25.9,
          "systemic_risk": 21.1,
          "urgency": 2.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 91.2,
          "systemic_risk": 53.6,
          "urgency": 32.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 12.9,
          "systemic_risk": 7.4,
          "urgency": 4.2,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 77.2,
          "systemic_risk": 31.4,
          "urgency": 58.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 26.4,
          "systemic_risk": 21.5,
          "urgency": 3.3,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 14.5,
          "systemic_risk": 11.9,
          "urgency": 7.3,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 24.6,
          "systemic_risk": 11.1,
          "urgency": 1.9,
          "direction": "improving"
        },
        "IND-12": {
          "severity": 16.6,
          "systemic_risk": 6.8,
          "urgency": 0.8,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 83.0,
          "systemic_risk": 75.1,
          "urgency": 64.8,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2024-06-30",
      "headline": {
        "severity": {
          "value": 58.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 83.0
            }
          ]
        },
        "systemic_risk": {
          "value": 26.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 41.5
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 33.8
            }
          ]
        },
        "urgency": {
          "value": 16.1,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 64.8
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 28.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        8,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 4.1,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 36.6,
          "systemic_risk": 23.2,
          "urgency": 1.7,
          "level_stress": 0.3657,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2024-06-30",
          "current_value": 1.83,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 15.0,
          "systemic_risk": 9.5,
          "urgency": 7.5,
          "level_stress": 0.15,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2024-06-30",
          "current_value": 18.9205,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 28.7,
          "systemic_risk": 12.9,
          "urgency": 6.9,
          "level_stress": 0.2866,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2024-06-30",
          "current_value": 9.115,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 13.9,
          "systemic_risk": 5.6,
          "urgency": 0.0,
          "level_stress": 0.1475,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 1004,
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2023-09-30",
          "current_value": 14.85,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 274,
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "level_stress": 0.8834,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2024-04-01",
          "current_value": 22.0,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 90,
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "level_stress": 0.6571,
          "measurement_confidence": "medium"
        }
      },
      "date": "2024-06-30",
      "severity": 58.2,
      "systemic_risk": 26.2,
      "urgency": 16.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        8,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 79.9,
          "systemic_risk": 36.8,
          "urgency": 22.5,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 63.9,
          "systemic_risk": 26.5,
          "urgency": 46.8,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 34.1,
          "systemic_risk": 22.1,
          "urgency": 1.4,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 30.8,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "direction": "improving"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 36.6,
          "systemic_risk": 23.2,
          "urgency": 1.7,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 15.0,
          "systemic_risk": 9.5,
          "urgency": 7.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 28.7,
          "systemic_risk": 12.9,
          "urgency": 6.9,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 13.9,
          "systemic_risk": 5.6,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 83.0,
          "systemic_risk": 33.8,
          "urgency": 64.8,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2024-09-30",
      "headline": {
        "severity": {
          "value": 57.3,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 84.6
            }
          ]
        },
        "systemic_risk": {
          "value": 25.6,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 41.5
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 34.4
            }
          ]
        },
        "urgency": {
          "value": 11.7,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 32.9
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 28.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2024-09-01",
          "current_value": 4.1,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 33.9,
          "systemic_risk": 21.5,
          "urgency": 0.8,
          "level_stress": 0.3394,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 1.967,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 21.4,
          "systemic_risk": 13.6,
          "urgency": 15.0,
          "level_stress": 0.2143,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 19.183,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.4,
          "systemic_risk": 9.2,
          "urgency": 4.6,
          "level_stress": 0.204,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 9.103,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 13.1,
          "systemic_risk": 5.3,
          "urgency": 2.8,
          "level_stress": 0.1396,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 1096,
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 17.92,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "level_stress": 0.9,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2024-04-01",
          "current_value": 22.0,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "level_stress": 0.6571,
          "measurement_confidence": "medium"
        }
      },
      "date": "2024-09-30",
      "severity": 57.3,
      "systemic_risk": 25.6,
      "urgency": 11.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 77.4,
          "systemic_risk": 35.3,
          "urgency": 22.5,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 64.7,
          "systemic_risk": 26.9,
          "urgency": 25.3,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 31.9,
          "systemic_risk": 20.8,
          "urgency": 0.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 18.2,
          "systemic_risk": 10.5,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "direction": "improving"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 33.9,
          "systemic_risk": 21.5,
          "urgency": 0.8,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 21.4,
          "systemic_risk": 13.6,
          "urgency": 15.0,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 20.4,
          "systemic_risk": 9.2,
          "urgency": 4.6,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 13.1,
          "systemic_risk": 5.3,
          "urgency": 2.8,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 17.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2024-12-31",
      "headline": {
        "severity": {
          "value": 56.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 84.6
            }
          ]
        },
        "systemic_risk": {
          "value": 25.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 41.5
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 34.4
            }
          ]
        },
        "urgency": {
          "value": 11.9,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 32.9
            },
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 28.1
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        6,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2024-12-01",
          "current_value": 4.1,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 30.3,
          "systemic_risk": 19.2,
          "urgency": 1.2,
          "level_stress": 0.3034,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2024-12-31",
          "current_value": 2.04,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 22.5,
          "systemic_risk": 14.2,
          "urgency": 8.8,
          "level_stress": 0.225,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2024-12-31",
          "current_value": 19.353,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 26.9,
          "systemic_risk": 12.1,
          "urgency": 4.0,
          "level_stress": 0.2691,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2024-12-31",
          "current_value": 9.153,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 12.9,
          "systemic_risk": 5.3,
          "urgency": 2.9,
          "level_stress": 0.1377,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 1188,
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 17.92,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "level_stress": 0.9,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 213,
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2024-04-01",
          "current_value": 22.0,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 274,
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "level_stress": 0.6571,
          "measurement_confidence": "medium"
        }
      },
      "date": "2024-12-31",
      "severity": 56.7,
      "systemic_risk": 25.4,
      "urgency": 11.9,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        6,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 76.7,
          "systemic_risk": 34.9,
          "urgency": 23.8,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 65.5,
          "systemic_risk": 27.2,
          "urgency": 24.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 29.0,
          "systemic_risk": 19.6,
          "urgency": 1.0,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 14.8,
          "systemic_risk": 8.6,
          "urgency": 6.6,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "direction": "improving"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 30.3,
          "systemic_risk": 19.2,
          "urgency": 1.2,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 22.5,
          "systemic_risk": 14.2,
          "urgency": 8.8,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 26.9,
          "systemic_risk": 12.1,
          "urgency": 4.0,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 12.9,
          "systemic_risk": 5.3,
          "urgency": 2.9,
          "direction": "stable"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2025-03-31",
      "headline": {
        "severity": {
          "value": 57.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 84.6
            }
          ]
        },
        "systemic_risk": {
          "value": 33.5,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 76.5
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 47.2
            }
          ]
        },
        "urgency": {
          "value": 17.7,
          "top_contributors": [
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 65.5
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 32.9
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        6,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2025-03-01",
          "current_value": 4.2,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 37.4,
          "systemic_risk": 30.6,
          "urgency": 5.2,
          "level_stress": 0.3741,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2025-03-31",
          "current_value": 2.844,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 33.8,
          "systemic_risk": 47.2,
          "urgency": 65.5,
          "level_stress": 0.3378,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2025-03-31",
          "current_value": 19.5972,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 27.6,
          "systemic_risk": 12.4,
          "urgency": 7.8,
          "level_stress": 0.2757,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2025-03-31",
          "current_value": 9.094,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 13.2,
          "systemic_risk": 5.4,
          "urgency": 5.1,
          "level_stress": 0.1405,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 1278,
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 17.92,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 84.6,
          "systemic_risk": 76.5,
          "urgency": 32.9,
          "level_stress": 0.9,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 303,
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2024-04-01",
          "current_value": 22.0,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 364,
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "level_stress": 0.6571,
          "measurement_confidence": "medium"
        }
      },
      "date": "2025-03-31",
      "severity": 57.7,
      "systemic_risk": 33.5,
      "urgency": 17.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        6,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.3,
          "systemic_risk": 34.1,
          "urgency": 23.7,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 66.7,
          "systemic_risk": 60.0,
          "urgency": 50.4,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 34.7,
          "systemic_risk": 28.4,
          "urgency": 4.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 41.5,
          "urgency": 28.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 7.8,
          "systemic_risk": 4.5,
          "urgency": 6.2,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "direction": "improving"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 37.4,
          "systemic_risk": 30.6,
          "urgency": 5.2,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 33.8,
          "systemic_risk": 47.2,
          "urgency": 65.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 27.6,
          "systemic_risk": 12.4,
          "urgency": 7.8,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 13.2,
          "systemic_risk": 5.4,
          "urgency": 5.1,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 19.7,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 84.6,
          "systemic_risk": 76.5,
          "urgency": 32.9,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2025-06-30",
      "headline": {
        "severity": {
          "value": 57.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 84.6
            }
          ]
        },
        "systemic_risk": {
          "value": 28.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 54.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 34.4
            }
          ]
        },
        "urgency": {
          "value": 15.4,
          "top_contributors": [
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 53.3
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 32.9
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        5,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2025-06-01",
          "current_value": 4.1,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 31.6,
          "systemic_risk": 20.0,
          "urgency": 4.0,
          "level_stress": 0.3164,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2025-06-30",
          "current_value": 3.038,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 39.2,
          "systemic_risk": 32.7,
          "urgency": 53.3,
          "level_stress": 0.3921,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2025-06-30",
          "current_value": 19.7893,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 31.2,
          "systemic_risk": 14.1,
          "urgency": 8.1,
          "level_stress": 0.3124,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2025-06-30",
          "current_value": 9.035,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 13.5,
          "systemic_risk": 5.5,
          "urgency": 2.3,
          "level_stress": 0.1437,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2021-09-30",
          "current_value": 16140.0,
          "direction": "unknown",
          "is_stale": true,
          "data_age_days": 1369,
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "level_stress": 0.2558,
          "measurement_confidence": "low"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2024-09-30",
          "current_value": 17.92,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "level_stress": 0.9,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 394,
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 28.1,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2024-04-01",
          "current_value": 22.0,
          "direction": "improving",
          "is_stale": true,
          "data_age_days": 455,
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "level_stress": 0.6571,
          "measurement_confidence": "medium"
        }
      },
      "date": "2025-06-30",
      "severity": 57.4,
      "systemic_risk": 28.2,
      "urgency": 15.4,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        5,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 76.8,
          "systemic_risk": 45.1,
          "urgency": 22.5,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 67.6,
          "systemic_risk": 29.3,
          "urgency": 41.6,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 30.1,
          "systemic_risk": 19.2,
          "urgency": 3.2,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 28.1,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 15.2,
          "systemic_risk": 8.7,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 61.8,
          "systemic_risk": 25.1,
          "urgency": 4.3,
          "direction": "improving"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 31.6,
          "systemic_risk": 20.0,
          "urgency": 4.0,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 39.2,
          "systemic_risk": 32.7,
          "urgency": 53.3,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 31.2,
          "systemic_risk": 14.1,
          "urgency": 8.1,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 13.5,
          "systemic_risk": 5.5,
          "urgency": 2.3,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 24.0,
          "systemic_risk": 15.8,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-14": {
          "severity": 84.6,
          "systemic_risk": 34.4,
          "urgency": 32.9,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 41.8,
          "systemic_risk": 15.0,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2025-09-30",
      "headline": {
        "severity": {
          "value": 59.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 85.8
            }
          ]
        },
        "systemic_risk": {
          "value": 36.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 66.9
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 49.6
            }
          ]
        },
        "urgency": {
          "value": 25.1,
          "top_contributors": [
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 54.8
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 44.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 10,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 10,
          "awaiting_llm_rubric": 4,
          "source_unavailable": 1
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [
        3
      ],
      "patterns_watch_any": [
        1,
        4,
        5,
        6,
        8,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 4.4,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 46.2,
          "systemic_risk": 37.8,
          "urgency": 15.4,
          "level_stress": 0.4623,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 2.98,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 37.2,
          "systemic_risk": 49.6,
          "urgency": 44.5,
          "level_stress": 0.3718,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 19.8848,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 33.8,
          "systemic_risk": 15.2,
          "urgency": 6.2,
          "level_stress": 0.3377,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 9.08,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 12.5,
          "systemic_risk": 5.1,
          "urgency": 0.4,
          "level_stress": 0.1334,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 24039.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 54.7,
          "systemic_risk": 40.4,
          "urgency": 22.2,
          "level_stress": 0.5816,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 18.54,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 486,
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "level_stress": 0.8,
          "measurement_confidence": "high"
        }
      },
      "date": "2025-09-30",
      "severity": 59.0,
      "systemic_risk": 36.2,
      "urgency": 25.1,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        3
      ],
      "watch_patterns": [
        1,
        4,
        5,
        6,
        8,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.5,
          "systemic_risk": 54.9,
          "urgency": 13.2,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 5.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "scored_indicator_count": 1
        },
        "financial_system": {
          "severity": 68.4,
          "systemic_risk": 40.2,
          "urgency": 33.5,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 53.0,
          "systemic_risk": 39.9,
          "urgency": 20.8,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 8.8,
          "systemic_risk": 7.0,
          "urgency": 0.0,
          "direction": "stable"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 46.2,
          "systemic_risk": 37.8,
          "urgency": 15.4,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 37.2,
          "systemic_risk": 49.6,
          "urgency": 44.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 33.8,
          "systemic_risk": 15.2,
          "urgency": 6.2,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 12.5,
          "systemic_risk": 5.1,
          "urgency": 0.4,
          "direction": "improving"
        },
        "IND-13": {
          "severity": 54.7,
          "systemic_risk": 40.4,
          "urgency": 22.2,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2025-12-31",
      "headline": {
        "severity": {
          "value": 63.7,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 85.8
            }
          ]
        },
        "systemic_risk": {
          "value": 43.2,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 77.6
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 72.6
            }
          ]
        },
        "urgency": {
          "value": 29.4,
          "top_contributors": [
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 71.7
            },
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 54.8
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 11,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 11,
          "awaiting_llm_rubric": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [
        3,
        6,
        9
      ],
      "patterns_watch_any": [
        1,
        5,
        8,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2025-12-01",
          "current_value": 4.4,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 42.4,
          "systemic_risk": 42.4,
          "urgency": 15.4,
          "level_stress": 0.4242,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2025-12-31",
          "current_value": 3.122,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 66.8,
          "systemic_risk": 72.6,
          "urgency": 71.7,
          "level_stress": 0.6675,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2025-12-31",
          "current_value": 20.229,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 39.1,
          "systemic_risk": 17.6,
          "urgency": 15.5,
          "level_stress": 0.3912,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2025-12-31",
          "current_value": 9.044,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 12.9,
          "systemic_risk": 5.2,
          "urgency": 4.3,
          "level_stress": 0.1371,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 24039.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 54.7,
          "systemic_risk": 44.9,
          "urgency": 22.2,
          "level_stress": 0.5816,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 18.54,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 92,
          "severity": 85.8,
          "systemic_risk": 77.6,
          "urgency": 17.2,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 578,
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 121,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "level_stress": 0.8,
          "measurement_confidence": "high"
        }
      },
      "date": "2025-12-31",
      "severity": 63.7,
      "systemic_risk": 43.2,
      "urgency": 29.4,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        3,
        6,
        9
      ],
      "watch_patterns": [
        1,
        5,
        8,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 74.9,
          "systemic_risk": 54.4,
          "urgency": 14.1,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 34.3,
          "systemic_risk": 12.3,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "financial_system": {
          "severity": 71.9,
          "systemic_risk": 63.9,
          "urgency": 53.9,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 52.2,
          "systemic_risk": 44.4,
          "urgency": 20.8,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 5.7,
          "systemic_risk": 4.5,
          "urgency": 4.4,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": 41.5,
          "systemic_risk": 14.9,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 42.4,
          "systemic_risk": 42.4,
          "urgency": 15.4,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 66.8,
          "systemic_risk": 72.6,
          "urgency": 71.7,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 39.1,
          "systemic_risk": 17.6,
          "urgency": 15.5,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 12.9,
          "systemic_risk": 5.2,
          "urgency": 4.3,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 54.7,
          "systemic_risk": 44.9,
          "urgency": 22.2,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 85.8,
          "systemic_risk": 77.6,
          "urgency": 17.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2026-03-31",
      "headline": {
        "severity": {
          "value": 69.1,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 91.5
            }
          ]
        },
        "systemic_risk": {
          "value": 40.2,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 66.9
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 57.9
            }
          ]
        },
        "urgency": {
          "value": 26.5,
          "top_contributors": [
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 54.8
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 45.2
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 11,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 11,
          "awaiting_llm_rubric": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        1,
        3,
        5,
        6,
        8,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2026-03-01",
          "current_value": 4.3,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 30,
          "severity": 36.7,
          "systemic_risk": 30.0,
          "urgency": 16.2,
          "level_stress": 0.3674,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2026-03-31",
          "current_value": 3.36,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 91.5,
          "systemic_risk": 57.9,
          "urgency": 45.2,
          "level_stress": 0.9146,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2026-03-31",
          "current_value": 20.6826,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 37.0,
          "systemic_risk": 16.7,
          "urgency": 6.0,
          "level_stress": 0.3704,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2026-03-31",
          "current_value": 8.807,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 16.4,
          "systemic_risk": 7.4,
          "urgency": 20.8,
          "level_stress": 0.1744,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 24039.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 54.7,
          "systemic_risk": 31.3,
          "urgency": 22.2,
          "level_stress": 0.5816,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 18.54,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 182,
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 668,
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 211,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "level_stress": 0.8,
          "measurement_confidence": "high"
        }
      },
      "date": "2026-03-31",
      "severity": 69.1,
      "systemic_risk": 40.2,
      "urgency": 26.5,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        1,
        3,
        5,
        6,
        8,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "scored_indicator_count": 1
        },
        "ethical_and_civic_integrity": {
          "severity": 34.3,
          "systemic_risk": 12.3,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "financial_system": {
          "severity": 78.0,
          "systemic_risk": 46.4,
          "urgency": 36.0,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 51.1,
          "systemic_risk": 31.0,
          "urgency": 21.0,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 66.9,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 6.3,
          "systemic_risk": 4.7,
          "urgency": 11.3,
          "direction": "deteriorating"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": 41.5,
          "systemic_risk": 14.9,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 36.7,
          "systemic_risk": 30.0,
          "urgency": 16.2,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 91.5,
          "systemic_risk": 57.9,
          "urgency": 45.2,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 37.0,
          "systemic_risk": 16.7,
          "urgency": 6.0,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 16.4,
          "systemic_risk": 7.4,
          "urgency": 20.8,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 54.7,
          "systemic_risk": 31.3,
          "urgency": 22.2,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 1.9,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2026-06-30",
      "headline": {
        "severity": {
          "value": 64.0,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 85.8
            }
          ]
        },
        "systemic_risk": {
          "value": 33.9,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 54.2
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 53.8
            }
          ]
        },
        "urgency": {
          "value": 19.8,
          "top_contributors": [
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 54.8
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 24.5
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 11,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 11,
          "awaiting_llm_rubric": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        8,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2026-06-01",
          "current_value": 4.2,
          "direction": "improving",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 31.8,
          "systemic_risk": 26.0,
          "urgency": 4.2,
          "level_stress": 0.3184,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2026-06-30",
          "current_value": 3.31,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 85.0,
          "systemic_risk": 53.8,
          "urgency": 24.5,
          "level_stress": 0.8501,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2026-06-30",
          "current_value": 20.8765,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 37.7,
          "systemic_risk": 17.0,
          "urgency": 13.7,
          "level_stress": 0.3772,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2026-06-30",
          "current_value": 8.718,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 17.8,
          "systemic_risk": 7.2,
          "urgency": 8.5,
          "level_stress": 0.1895,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 24039.0,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 273,
          "severity": 54.7,
          "systemic_risk": 31.3,
          "urgency": 7.2,
          "level_stress": 0.5816,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2025-09-30",
          "current_value": 18.54,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 273,
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "level_stress": 0.9125,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 759,
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 302,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "level_stress": 0.8,
          "measurement_confidence": "high"
        }
      },
      "date": "2026-06-30",
      "severity": 64.0,
      "systemic_risk": 33.9,
      "urgency": 19.8,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        8,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.8,
          "systemic_risk": 44.5,
          "urgency": 13.2,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 34.3,
          "systemic_risk": 12.8,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "financial_system": {
          "severity": 74.1,
          "systemic_risk": 43.6,
          "urgency": 21.1,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 50.1,
          "systemic_risk": 30.2,
          "urgency": 6.6,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 10.0,
          "systemic_risk": 5.8,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": 41.5,
          "systemic_risk": 14.9,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 31.8,
          "systemic_risk": 26.0,
          "urgency": 4.2,
          "direction": "improving"
        },
        "IND-10": {
          "severity": 85.0,
          "systemic_risk": 53.8,
          "urgency": 24.5,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 37.7,
          "systemic_risk": 17.0,
          "urgency": 13.7,
          "direction": "stable"
        },
        "IND-12": {
          "severity": 17.8,
          "systemic_risk": 7.2,
          "urgency": 8.5,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 54.7,
          "systemic_risk": 31.3,
          "urgency": 7.2,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 85.8,
          "systemic_risk": 34.9,
          "urgency": 17.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 4.2,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2026-09-30",
      "headline": {
        "severity": {
          "value": 65.8,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 86.7
            }
          ]
        },
        "systemic_risk": {
          "value": 40.3,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 78.4
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 74.0
            }
          ]
        },
        "urgency": {
          "value": 24.2,
          "top_contributors": [
            {
              "indicator_id": "IND-06",
              "name": "Trust in government and courts",
              "value": 54.8
            },
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 30.3
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 11,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 11,
          "awaiting_llm_rubric": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [
        3,
        7
      ],
      "patterns_watch_any": [
        4,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2026-09-01",
          "current_value": 4.2,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 29,
          "severity": 30.6,
          "systemic_risk": 30.6,
          "urgency": 20.7,
          "level_stress": 0.3059,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 3.26,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 74.0,
          "systemic_risk": 74.0,
          "urgency": 21.6,
          "level_stress": 0.7396,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 21.0603,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 46.3,
          "systemic_risk": 20.8,
          "urgency": 30.3,
          "level_stress": 0.4632,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 8.621,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 20.1,
          "systemic_risk": 9.2,
          "urgency": 18.3,
          "level_stress": 0.2139,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 27054.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 65.9,
          "systemic_risk": 43.2,
          "urgency": 23.0,
          "level_stress": 0.7013,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 19.46,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 0,
          "severity": 86.7,
          "systemic_risk": 78.4,
          "urgency": 22.2,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 851,
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 394,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "level_stress": 0.8,
          "measurement_confidence": "high"
        }
      },
      "date": "2026-09-30",
      "severity": 65.8,
      "systemic_risk": 40.3,
      "urgency": 24.2,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [
        3,
        7
      ],
      "watch_patterns": [
        4,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.5,
          "systemic_risk": 44.4,
          "urgency": 13.2,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 34.3,
          "systemic_risk": 12.8,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "financial_system": {
          "severity": 74.7,
          "systemic_risk": 65.3,
          "urgency": 27.4,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 58.8,
          "systemic_risk": 40.7,
          "urgency": 22.5,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 8.9,
          "systemic_risk": 5.2,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": 41.5,
          "systemic_risk": 14.9,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 54.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 30.6,
          "systemic_risk": 30.6,
          "urgency": 20.7,
          "direction": "deteriorating"
        },
        "IND-10": {
          "severity": 74.0,
          "systemic_risk": 74.0,
          "urgency": 21.6,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 46.3,
          "systemic_risk": 20.8,
          "urgency": 30.3,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 20.1,
          "systemic_risk": 9.2,
          "urgency": 18.3,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 65.9,
          "systemic_risk": 43.2,
          "urgency": 23.0,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 86.7,
          "systemic_risk": 78.4,
          "urgency": 22.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 4.2,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    },
    {
      "as_of_date": "2026-12-26",
      "headline": {
        "severity": {
          "value": 65.4,
          "top_contributors": [
            {
              "indicator_id": "IND-01",
              "name": "Interpersonal and racial trust",
              "value": 92.2
            },
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 86.7
            }
          ]
        },
        "systemic_risk": {
          "value": 38.8,
          "top_contributors": [
            {
              "indicator_id": "IND-14",
              "name": "Government debt sustainability",
              "value": 78.4
            },
            {
              "indicator_id": "IND-10",
              "name": "Household debt delinquency",
              "value": 60.4
            }
          ]
        },
        "urgency": {
          "value": 16.7,
          "top_contributors": [
            {
              "indicator_id": "IND-11",
              "name": "Bank deposits and liquidity",
              "value": 30.3
            },
            {
              "indicator_id": "IND-13",
              "name": "Business failures and bankruptcies",
              "value": 23.0
            }
          ]
        }
      },
      "coverage": {
        "priority_15_scored_ok": 11,
        "priority_15_scored_ok_ids": [
          "IND-01",
          "IND-03",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_15_status_counts": {
          "ok": 11,
          "awaiting_llm_rubric": 4
        },
        "priority_15_event_rubric_unscored": [
          "IND-02",
          "IND-04",
          "IND-07",
          "IND-08"
        ],
        "priority_with_any_observation": [
          "IND-01",
          "IND-03",
          "IND-04",
          "IND-05",
          "IND-06",
          "IND-09",
          "IND-10",
          "IND-11",
          "IND-12",
          "IND-13",
          "IND-14",
          "IND-15"
        ],
        "priority_with_any_observation_count": 12
      },
      "patterns_triggered": [],
      "patterns_watch_any": [
        3,
        4,
        7,
        9,
        10
      ],
      "key_indicators": {
        "IND-09": {
          "name": "Unemployment and real wage growth",
          "data_status": "ok",
          "observation_date": "2026-11-01",
          "current_value": 4.0,
          "direction": "stable",
          "is_stale": false,
          "data_age_days": 55,
          "severity": 20.2,
          "systemic_risk": 20.2,
          "urgency": 7.0,
          "level_stress": 0.202,
          "measurement_confidence": "high"
        },
        "IND-10": {
          "name": "Household debt delinquency",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 3.26,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 87,
          "severity": 74.0,
          "systemic_risk": 60.4,
          "urgency": 21.6,
          "level_stress": 0.7396,
          "measurement_confidence": "high"
        },
        "IND-11": {
          "name": "Bank deposits and liquidity",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 21.0603,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 87,
          "severity": 46.3,
          "systemic_risk": 20.8,
          "urgency": 30.3,
          "level_stress": 0.4632,
          "measurement_confidence": "high"
        },
        "IND-12": {
          "name": "Bank capital adequacy",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 8.621,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 87,
          "severity": 20.1,
          "systemic_risk": 9.2,
          "urgency": 18.3,
          "level_stress": 0.2139,
          "measurement_confidence": "high"
        },
        "IND-13": {
          "name": "Business failures and bankruptcies",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 27054.0,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 87,
          "severity": 65.9,
          "systemic_risk": 37.8,
          "urgency": 23.0,
          "level_stress": 0.7013,
          "measurement_confidence": "medium"
        },
        "IND-14": {
          "name": "Government debt sustainability",
          "data_status": "ok",
          "observation_date": "2026-09-30",
          "current_value": 19.46,
          "direction": "deteriorating",
          "is_stale": false,
          "data_age_days": 87,
          "severity": 86.7,
          "systemic_risk": 78.4,
          "urgency": 22.2,
          "level_stress": 0.9222,
          "measurement_confidence": "high"
        },
        "IND-01": {
          "name": "Interpersonal and racial trust",
          "data_status": "ok",
          "observation_date": "2024-06-01",
          "current_value": 24.3,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 938,
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "level_stress": 0.9222,
          "measurement_confidence": "medium"
        },
        "IND-06": {
          "name": "Trust in government and courts",
          "data_status": "ok",
          "observation_date": "2025-09-01",
          "current_value": 17.0,
          "direction": "deteriorating",
          "is_stale": true,
          "data_age_days": 481,
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 19.8,
          "level_stress": 0.8,
          "measurement_confidence": "medium"
        }
      },
      "date": "2026-12-26",
      "severity": 65.4,
      "systemic_risk": 38.8,
      "urgency": 16.7,
      "scored_priority_count": 0,
      "total_priority_count": 15,
      "triggered_patterns": [],
      "watch_patterns": [
        3,
        4,
        7,
        9,
        10
      ],
      "domains": {
        "social_cohesion_and_safety": {
          "severity": 75.5,
          "systemic_risk": 44.4,
          "urgency": 13.2,
          "scored_indicator_count": 2
        },
        "ethical_and_civic_integrity": {
          "severity": 34.3,
          "systemic_risk": 12.8,
          "urgency": 0.0,
          "scored_indicator_count": 2
        },
        "financial_system": {
          "severity": 74.7,
          "systemic_risk": 63.9,
          "urgency": 27.4,
          "scored_indicator_count": 4
        },
        "government_and_institutions": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 19.8,
          "scored_indicator_count": 1
        },
        "household_and_business_economy": {
          "severity": 56.8,
          "systemic_risk": 34.3,
          "urgency": 19.8,
          "scored_indicator_count": 2
        }
      },
      "indicators": {
        "IND-01": {
          "severity": 92.2,
          "systemic_risk": 54.2,
          "urgency": 16.5,
          "direction": "deteriorating"
        },
        "IND-02": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-03": {
          "severity": 8.9,
          "systemic_risk": 5.2,
          "urgency": 0.0,
          "direction": "improving"
        },
        "IND-04": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "deteriorating"
        },
        "IND-05": {
          "severity": 41.5,
          "systemic_risk": 14.9,
          "urgency": 0.0,
          "direction": "unknown"
        },
        "IND-06": {
          "severity": 75.2,
          "systemic_risk": 30.6,
          "urgency": 19.8,
          "direction": "deteriorating"
        },
        "IND-07": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-08": {
          "severity": null,
          "systemic_risk": null,
          "urgency": null,
          "direction": "unknown"
        },
        "IND-09": {
          "severity": 20.2,
          "systemic_risk": 20.2,
          "urgency": 7.0,
          "direction": "stable"
        },
        "IND-10": {
          "severity": 74.0,
          "systemic_risk": 60.4,
          "urgency": 21.6,
          "direction": "deteriorating"
        },
        "IND-11": {
          "severity": 46.3,
          "systemic_risk": 20.8,
          "urgency": 30.3,
          "direction": "deteriorating"
        },
        "IND-12": {
          "severity": 20.1,
          "systemic_risk": 9.2,
          "urgency": 18.3,
          "direction": "deteriorating"
        },
        "IND-13": {
          "severity": 65.9,
          "systemic_risk": 37.8,
          "urgency": 23.0,
          "direction": "deteriorating"
        },
        "IND-14": {
          "severity": 86.7,
          "systemic_risk": 78.4,
          "urgency": 22.2,
          "direction": "deteriorating"
        },
        "IND-15": {
          "severity": 5.3,
          "systemic_risk": 4.2,
          "urgency": 0.0,
          "direction": "improving"
        }
      }
    }
  ]
}
;
