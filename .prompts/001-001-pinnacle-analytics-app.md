# Story

Your task is to implement a clean, modern front-end for a Pinnacle Analytics backend.
Use a dark theme similar to GitHub or Coolify.

# Essence

Main idea: the frontend should request data from the backend API using the following endpoints:

* `get_client_balance`
* `billing_period_bets`
* `account_info`

All endpoints require an `x-api-key` header for authentication.

## What the site should display

Well-designed analytics, including:

* PnL for today and for the current week
* Current balance

Balance warnings:

* Show a **large red exclamation mark** if the balance is below **5,000 USD**

* Show a **large yellow exclamation mark** if the balance is below **6,000 USD**

* A list of bets with their win/loss values in **USDT**

# Billing period

There is a required turnover (total amount of risk per billing period) of **50,000 USD per month**.
The billing period starts on `billing_period_day`.

Example:

* `billing_period_day = 13` means the billing period starts on the 13th day of each month.

### Turnover definition

> **Turnover = sum of risk for all bets with status:**
> `ACCEPTED`, `WON`, `LOST`, `REFUNDED`
>
> Exclude: `CANCELLED`, `REJECTED`

### UI requirements

* Display a progress bar showing how much turnover has already been achieved in the current billing period
* Use data from `billing_period_bets`

If the current turnover is **below 50,000 USD**:

* Show an estimate of how much will be charged at the end of the period
* Formula: `5,000 USD + max(winLoss, 0)`
* winLoss must be calculated from the bets
* winLoss may be positive or negative. It is total profit

# Arbitrage opportunities

**Important:** arbitrage is **not the main goal** of this site. These numbers should be displayed discreetly and elegantly.

Hide by default arbitrage estimates if the remaining turnover is zero.

## 1. Internal arbitrage (same account)

Estimate the cost of completing the turnover requirement using internal arbitrage.

Example:

* Remaining turnover: 40,000 USD
* Available arbitrage margin: 5%

You could place opposing bets within the same account.

**Estimated cost:**

```
Cost ≈ remaining_turnover × margin
```

This value may be visible on hover (or via another subtle interaction, collapsed, info icon etc), to make it clear this is not the primary strategy.

**Note to display:**

> "We may pay this cost and continue using this account next month."

## 2. External arbitrage (burn account)

Estimate the cost of using an external bookmaker for arbitrage.

Explanation:

* If there are large losses, bets can be placed on this account and an external bookmaker
* This may be cheaper, but it will likely result in losing API access

Allow the user to configure the margin used for this calculation.

**Estimated cost:**

```
Cost ≈ max(0, 5,000 + winLoss) × margin
```

winLoss - a total profit during bulling period. May be positive or negative.

**Note to display:**

> "We may pay this cost, but we will lose API access next month."

# Formal rules for API access

```
The account must have at least USD 50,000 wagered each month to retain access, with no exceptions.
The activity level is measured from the day access is provided to the same day in the following month.

The account activity must also be assessed as commercially viable by the Trading Team.

During the 3-month trial period:
- If you fail to risk USD 50,000 during a month, your account will be charged USD 5,000 minus any losses during that month. API access will then be removed.
- You must maintain a minimum balance of USD 5,000. If the balance falls below this and no deposit is made within 24 hours of notice, API access will be removed.
- If you request a withdrawal that reduces the balance below USD 5,000 before the USD 50,000 activity requirement is met, you will be charged as described above before withdrawal.

After the trial period, the account will be reviewed monthly to ensure:
- The required activity level is achieved
- The activity remains commercially viable

If these conditions are not met, API access may be removed.
```

# Token access

On first visit, display a large banner requesting an API key. You may blur background.

If no API key is provided, instruct the user to contact:

* **Telegram:** [@iliyasone](t.me/iliyasone)
* **Email:** [iliyas.dzabbarov@gmail.com](mailto:iliyas.dzabbarov@gmail.com)

# Cache behavior

* Store the API key in long-term browser storage
* `get_client_balance` and `account_info` should be requested on every page load
* `billing_period_bets` should be cached if the data is **less than 1 hour old**

Additional requirements:

* Provide a button to manually refresh bets
* Automatically start loading bets when the page opens (if old)
* Show a loading state while bets are being retrieved

# Previous billing period

`billing_period_bets` must support fetching data for the previous billing period as well.

# Settings

Provide a settings panel for:

* API key management
* Arbitrage margin percentage (default: **5%**)

# Backend URL

* The backend URL must be provided via a build-time environment variable on Vercel
* For local testing, use the value from `.env`

# Test

The project must run locally using:

```bash
npm run dev
```

Use an MCP server to open and test the site with a real API key (also provided via `.env`).

# README.md

Write a README that briefly explains what this site does.

Include:

* A short project description
* A placeholder section for screenshots (temporary images are fine)
* Contact details for assistance
* A link to the backend repository:

[https://github.com/iliyasone/pi](https://github.com/iliyasone/pi)

# API specification

```json
{"openapi":"3.1.0","info":{"title":"Pinnacle Analytics API","description":"API for accessing Pinnacle betting data","version":"1.0.0"},"paths":{"/get_bets":{"post":{"summary":"Get Bets","operationId":"get_bets_get_bets_post","parameters":[{"name":"x-api-key","in":"header","required":true,"schema":{"type":"string","description":"API key for authentication","title":"X-Api-Key"},"description":"API key for authentication"}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"$ref":"#/components/schemas/BetsRequest"}}}},"responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"$ref":"#/components/schemas/BetsResponseModel"}}}},"422":{"description":"Validation Error","content":{"application/json":{"schema":{"$ref":"#/components/schemas/HTTPValidationError"}}}}}}},"/get_leagues":{"post":{"summary":"Get Leagues","operationId":"get_leagues_get_leagues_post","parameters":[{"name":"x-api-key","in":"header","required":true,"schema":{"type":"string","description":"API key for authentication","title":"X-Api-Key"},"description":"API key for authentication"}],"responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"$ref":"#/components/schemas/LeaguesResponse"}}}},"422":{"description":"Validation Error","content":{"application/json":{"schema":{"$ref":"#/components/schemas/HTTPValidationError"}}}}}}},"/get_client_balance":{"post":{"summary":"Get Client Balance","operationId":"get_client_balance_get_client_balance_post","parameters":[{"name":"x-api-key","in":"header","required":true,"schema":{"type":"string","description":"API key for authentication","title":"X-Api-Key"},"description":"API key for authentication"}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"$ref":"#/components/schemas/ClientBalanceRequest"}}}},"responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"$ref":"#/components/schemas/ClientBalanceResponse"}}}},"422":{"description":"Validation Error","content":{"application/json":{"schema":{"$ref":"#/components/schemas/HTTPValidationError"}}}}}}},"/account_info":{"get":{"summary":"Get Account Info","operationId":"get_account_info_account_info_get","parameters":[{"name":"x-api-key","in":"header","required":true,"schema":{"type":"string","description":"API key for authentication","title":"X-Api-Key"},"description":"API key for authentication"}],"responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"$ref":"#/components/schemas/AccountInfoResponse"}}}},"422":{"description":"Validation Error","content":{"application/json":{"schema":{"$ref":"#/components/schemas/HTTPValidationError"}}}}}}},"/health":{"get":{"summary":"Health Check","operationId":"health_check_health_get","responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"additionalProperties":{"type":"string"},"type":"object","title":"Response Health Check Health Get"}}}}}}},"/billing_period_bets":{"post":{"summary":"Get Billing Period Bets","operationId":"get_billing_period_bets_billing_period_bets_post","parameters":[{"name":"x-api-key","in":"header","required":true,"schema":{"type":"string","description":"API key for authentication","title":"X-Api-Key"},"description":"API key for authentication"}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"$ref":"#/components/schemas/BillingPeriodBetsRequest"}}}},"responses":{"200":{"description":"Successful Response","content":{"application/json":{"schema":{"$ref":"#/components/schemas/BillingPeriodBetsResponse"}}}},"422":{"description":"Validation Error","content":{"application/json":{"schema":{"$ref":"#/components/schemas/HTTPValidationError"}}}}}}}},"components":{"schemas":{"AccountInfoResponse":{"properties":{"account_name":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Account Name"},"base_api_url":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Base Api Url"}},"type":"object","required":["account_name","base_api_url"],"title":"AccountInfoResponse"},"BalanceData":{"properties":{"availableBalance":{"type":"number","title":"Availablebalance"},"outstandingTransactions":{"type":"number","title":"Outstandingtransactions"},"givenCredit":{"type":"number","title":"Givencredit"},"currency":{"type":"string","title":"Currency"}},"type":"object","required":["availableBalance","outstandingTransactions","currency"],"title":"BalanceData"},"BetStatus":{"type":"string","enum":["ACCEPTED","CANCELLED","LOSE","PENDING_ACCEPTANCE","REFUNDED","NOT_ACCEPTED","WON","REJECTED"]},"BetStatus2":{"type":"string","enum":["ACCEPTED","CANCELLED","LOST","PENDING_ACCEPTANCE","REFUNDED","NOT_ACCEPTED","WON","REJECTED","HALF_WON_HALF_PUSHED","HALF_LOST_HALF_PUSHED"]},"BetTypeFull":{"type":"string","enum":["MONEYLINE","TEAM_TOTAL_POINTS","SPREAD","TOTAL_POINTS","SPECIAL","PARLAY","TEASER","MANUAL"]},"BetsRequest":{"properties":{"days":{"type":"integer","maximum":30.0,"minimum":1.0,"title":"Days","description":"Number of past days to retrieve bets (max 30)","default":1}},"type":"object","title":"BetsRequest"},"BetsResponseModel":{"properties":{"moreAvailable":{"type":"boolean","title":"Moreavailable"},"pageSize":{"type":"integer","title":"Pagesize"},"fromRecord":{"type":"integer","title":"Fromrecord"},"toRecord":{"type":"integer","title":"Torecord"},"straightBets":{"items":{"$ref":"#/components/schemas/StraightBetV3"},"type":"array","title":"Straightbets","default":[]},"parlayBets":{"items":{"$ref":"#/components/schemas/ParlayBetV2"},"type":"array","title":"Parlaybets","default":[]},"teaserBets":{"items":{"$ref":"#/components/schemas/TeaserBet"},"type":"array","title":"Teaserbets","default":[]},"specialBets":{"items":{"$ref":"#/components/schemas/SpecialBetV3"},"type":"array","title":"Specialbets","default":[]},"manualBets":{"items":{"$ref":"#/components/schemas/ManualBet"},"type":"array","title":"Manualbets","default":[]}},"type":"object","required":["moreAvailable","pageSize","fromRecord","toRecord"],"title":"BetsResponseModel"},"BillingPeriodBetsRequest":{"properties":{"period":{"$ref":"#/components/schemas/BillingPeriodSelector","description":"Select which billing period to retrieve bets for","default":"CURRENT"}},"type":"object","title":"BillingPeriodBetsRequest"},"BillingPeriodBetsResponse":{"properties":{"billing_period_day":{"type":"integer","title":"Billing Period Day"},"period_start":{"type":"string","format":"date-time","title":"Period Start"},"period_end":{"type":"string","format":"date-time","title":"Period End"},"bets":{"$ref":"#/components/schemas/BetsResponseModel"}},"type":"object","required":["billing_period_day","period_start","period_end","bets"],"title":"BillingPeriodBetsResponse"},"BillingPeriodSelector":{"type":"string","enum":["CURRENT","PREVIOUS"]},"CancellationDetailsV3":{"properties":{"key":{"type":"string","title":"Key"},"value":{"type":"string","title":"Value"}},"type":"object","required":["key","value"],"title":"CancellationDetailsV3"},"CancellationReasonV3":{"properties":{"code":{"type":"string","title":"Code"},"details":{"items":{"$ref":"#/components/schemas/CancellationDetailsV3"},"type":"array","title":"Details"}},"type":"object","required":["code","details"],"title":"CancellationReasonV3"},"ClientBalanceRequest":{"properties":{},"type":"object","title":"ClientBalanceRequest"},"ClientBalanceResponse":{"properties":{"data":{"$ref":"#/components/schemas/BalanceData"}},"type":"object","required":["data"],"title":"ClientBalanceResponse"},"HTTPValidationError":{"properties":{"detail":{"items":{"$ref":"#/components/schemas/ValidationError"},"type":"array","title":"Detail"}},"type":"object","title":"HTTPValidationError"},"LeagueV3":{"properties":{"id":{"type":"integer","title":"Id"},"name":{"type":"string","title":"Name"},"homeTeamType":{"type":"string","title":"Hometeamtype"},"hasOfferings":{"type":"boolean","title":"Hasofferings"},"container":{"type":"string","title":"Container"},"allowRoundRobins":{"type":"boolean","title":"Allowroundrobins"},"leagueSpecialsCount":{"type":"integer","title":"Leaguespecialscount"},"eventSpecialsCount":{"type":"integer","title":"Eventspecialscount"},"eventCount":{"type":"integer","title":"Eventcount"}},"type":"object","required":["id","name"],"title":"LeagueV3"},"LeaguesResponse":{"properties":{"leagues":{"items":{"$ref":"#/components/schemas/LeagueV3"},"type":"array","title":"Leagues"}},"type":"object","required":["leagues"],"title":"LeaguesResponse"},"ManualBet":{"properties":{},"type":"object","title":"ManualBet"},"OddsFormat":{"type":"string","enum":["AMERICAN","DECIMAL","HONGKONG","INDONESIAN","MALAY"]},"ParlayBetV2":{"properties":{},"type":"object","title":"ParlayBetV2"},"SpecialBetV3":{"properties":{},"type":"object","title":"SpecialBetV3"},"StraightBetV3":{"properties":{"betId":{"type":"integer","title":"Betid"},"wagerNumber":{"type":"integer","title":"Wagernumber"},"placedAt":{"type":"string","title":"Placedat"},"betStatus":{"$ref":"#/components/schemas/BetStatus"},"betStatus2":{"$ref":"#/components/schemas/BetStatus2"},"betType":{"$ref":"#/components/schemas/BetTypeFull"},"win":{"type":"number","title":"Win"},"risk":{"type":"number","title":"Risk"},"oddsFormat":{"$ref":"#/components/schemas/OddsFormat"},"updateSequence":{"type":"integer","title":"Updatesequence"},"price":{"type":"number","title":"Price"},"isLive":{"type":"boolean","title":"Islive"},"eventStartTime":{"type":"string","title":"Eventstarttime"},"winLoss":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Winloss"},"customerCommission":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Customercommission"},"cancellationReason":{"$ref":"#/components/schemas/CancellationReasonV3"},"sportId":{"type":"integer","title":"Sportid"},"leagueId":{"type":"integer","title":"Leagueid"},"eventId":{"type":"integer","title":"Eventid"},"handicap":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Handicap"},"teamName":{"type":"string","title":"Teamname"},"side":{"anyOf":[{"type":"string","enum":["OVER","UNDER"]},{"type":"null"}],"title":"Side"},"pitcher1":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Pitcher1"},"pitcher2":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Pitcher2"},"pitcher1MustStart":{"anyOf":[{"type":"boolean"},{"type":"null"}],"title":"Pitcher1Muststart"},"pitcher2MustStart":{"anyOf":[{"type":"boolean"},{"type":"null"}],"title":"Pitcher2Muststart"},"team1":{"type":"string","title":"Team1"},"team2":{"type":"string","title":"Team2"},"periodNumber":{"type":"integer","title":"Periodnumber"},"team1Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Team1Score"},"team2Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Team2Score"},"ftTeam1Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Ftteam1Score"},"ftTeam2Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Ftteam2Score"},"pTeam1Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Pteam1Score"},"pTeam2Score":{"anyOf":[{"type":"number"},{"type":"null"}],"title":"Pteam2Score"},"resultingUnit":{"type":"string","title":"Resultingunit"}},"type":"object","required":["betId","wagerNumber","placedAt","betStatus","betStatus2","betType","win","risk","oddsFormat","updateSequence","price","isLive","eventStartTime"],"title":"StraightBetV3"},"TeaserBet":{"properties":{},"type":"object","title":"TeaserBet"},"ValidationError":{"properties":{"loc":{"items":{"anyOf":[{"type":"string"},{"type":"integer"}]},"type":"array","title":"Location"},"msg":{"type":"string","title":"Message"},"type":{"type":"string","title":"Error Type"}},"type":"object","required":["loc","msg","type"],"title":"ValidationError"}}}}
```