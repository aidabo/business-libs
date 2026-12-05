# estate問い合わせ送信経路・返信先台帳

この文書は、business-libsの`estate` packageにある問い合わせform／componentと、host／Ghost側の実際の送信経路をまとめる。

対象の実装は次の3 repositoryに分かれる。

| 層 | repository | 主な場所 |
|---|---|---|
| UI package | `business-libs` | `estate/src/*Inquiry*.tsx`、`estate/src/AgentCard.tsx` |
| host API | `jibunsee-react` | `apps/host/src/app/api/estate/*/route.ts` |
| 保存・メール | `Ghost` | `ghost/core/core/server/api/endpoints/estate-*-public.js`、`estate_inquiries`関連schema |

## 先に結論：staffが返信するとき

### 顧客の返信先はメールに入っている

物件問い合わせと担当者問い合わせのstaff向けメールには、次の2通りで顧客メールアドレスが入る。

1. 本文に`Email: <顧客email>`として表示される
2. メールheaderの`Reply-To`が顧客emailになる

したがって、通常はstaffのメールclientで「返信」を押せば顧客へ返信できる。staff自身のメールアドレスを本文へ表示する設計ではない。受信したstaff mailboxが宛先なので、返信先としてstaff自身のアドレスを本文に書く必要はない。

顧客へ送る受付確認メールは`to=顧客email`で、`Reply-To`は解決した担当staffまたは`ESTATE_AGENT_INBOX`になる。顧客が受付確認メールへ返信すると、担当staff側へ届く。DBの`metadata.notifications.customer.replyTo`にも実際に使った値を保存する。

### 実際に誰へ送ったかは、現在のDBだけでは完全には監査できない

現在の実装には次の制限がある。

- `/api/estate/inquiries`のtop-level `agent_user_id`は送信時のstaff解決後に列として保存されない。AgentCard経路は`agent_contact` metadataにopaque idを保存する
- notification metadataにはrecipient件数・成功／失敗状態に加え、顧客返信用の代表宛先が保存される。ただしstaff通知の全recipient一覧は保存されない
- staff通知の全recipient一覧はDBへ保存せず、customer reply用の代表recipientをmetadataへ保存する
- staff割当が後から変更されても、保存済みのcustomer `replyTo`は再送時に優先される

つまり、受信メールのheader／本文が残っていれば返信相手は分かるが、メール自体を失った場合に「その時点でどのstaff mailboxへ送ったか」をDBだけで確実に再現できるとは限らない。この点は現在の実装上の監査限界である。

## form／component一覧

| component | 保存 | staff宛先 | 顧客への確認 |
|---|---|---|---|
| `InquiryForm` | `estate_inquiries` | 物件staff、または`ESTATE_AGENT_INBOX` | 受付確認メール |
| `RenovationInquiryForm` | `estate_inquiries` | `ESTATE_AGENT_INBOX` | 受付確認メール |
| `SaleInquiry` | `estate_inquiries` | `agentUserId`で選んだstaff、または`ESTATE_AGENT_INBOX` | 受付確認メール |
| `AgentCard` | `estate_inquiries`（`agent_contact`） | `agentUserId`で選んだstaff、または`ESTATE_AGENT_INBOX` | 確認メール（best-effort） |
| `InquiryDispatcher`（deprecated・送信utility） | — | endpoint設定次第 | endpoint設定次第 |

### 1. `InquiryForm`

source: `business-libs/estate/src/InquiryForm.tsx`

| 項目 | 内容 |
|---|---|
| default endpoint | `POST /api/estate/inquiries` |
| endpoint prop | `endpoint` |
| 入力 | `name`, `email`, `phone`, `message` |
| 物件指定 | `selectedPropertyIdKey`（既定`estate.selectedPropertyId`）、`inquiryPropertiesKey`（既定`estate.inquiry.properties`） |
| payload | 顧客入力、`propertyId`／`propertyIds`、選択物件、`submittedAt` |
| event | StackPage時に`estate:inquiry:submitted`をemit |
| 保存 | `estate_inquiries`と`estate_inquiry_properties` |
| 通知 | property staffへ通知、顧客へ受付確認 |
| 受付番号 | property typeに応じた`R/S/V-NNNNNN`等 |

`propertyIds`はclientから受け取るが、物件名・住所・内部問い合わせ番号はGhost側で`estate_properties`から再解決する。clientが送った表示名をstaff通知の正本にはしない。

### 2. `RenovationInquiryForm`

source: `business-libs/estate/src/RenovationInquiryForm.tsx`

| 項目 | 内容 |
|---|---|
| default endpoint | `POST /api/estate/inquiries` |
| endpoint prop | `endpoint` |
| 入力 | `name`, `email`, `phone`, `address`, `scope`, `budget`, `timing`, `message` |
| 固定値 | `source: renovation-consultation`、`inquiry_type: renovation_consultation` |
| payload | `message`へscope／住所／予算／時期／本文を整形し、metadataにも元項目を格納 |
| staff指定 | `agent_user_id` propなし |
| fallback送信先 | `ESTATE_AGENT_INBOX`。property idがないためproperty staffへは解決されない |
| 保存 | `estate_inquiries` |

このformでは担当staffを選べない。`property_ids`も送らないため、Ghostのstaff解決は空になり、設定済み`ESTATE_AGENT_INBOX`へ送る経路になる。

### 3. `SaleInquiry`

source: `business-libs/estate/src/SaleInquiry.tsx`

| prop | default／意味 |
|---|---|
| `endpoint` | `/api/estate/inquiries` |
| `agentUserId` | 空。設定時はGhost user idで査定担当staffを指定 |
| `asDialog` | `false`。trueなら`openEvent`を受けてdialog表示 |
| `openEvent` | `estate:sale:assessment:open` |
| `emitOnSubmit` | `true`。`estate:inquiry:submitted`をemit |
| `promoCodeKey` | `estate.promoCode`。`OfferDetail`で設定されたcodeをpayloadへ含める |

入力は`name`, `email`, `phone`, `address`, `propertyType`, `approxSqm`, `message`。送信時に`inquiry_type: valuation`、`source: sale-assessment`、`agent_user_id`を付ける。物件査定のmessageは住所・種別・面積・promo codeなどを含む形へ整形される。

宛先staffは`agent_user_id`からserver-sideでactive Ghost userのemailへ解決される。`agent_user_id`自体は`estate_inquiries`の列へ保存されないが、実際に使ったcustomer `replyTo`はmetadataから復元できる。

### 4. `AgentCard`

source: `business-libs/estate/src/AgentCard.tsx`

| prop | default／意味 |
|---|---|
| `endpoint` | `/api/estate/agent-contact` |
| `agentUserId` | 空。page builderが選ぶopaque Ghost user id |
| `name`, `title`, `image`, `phone`, `email`, `bio` | card表示用。`email`は表示用で、送信先指定には使わない |
| `privacyPolicyUrl` | 同意欄のリンク |
| `contactLabel` | 問い合わせボタン表示 |
| `__stackpage` | 送信後に`estate:agent:contact:submitted`をemit |

入力は`name`, `name_kana`, `email`, `phone`, `company`, `company_kana`, `message`, `consent`。送信payloadには表示用`agent_name`とopaqueな`agent_user_id`も含む。

`POST /api/estate/agent-contact`はGhostの`estateAgentContactPublic.add`へ転送する。Ghostは送信前に`estate_inquiries`へ`inquiry_type: agent_contact`として保存し、`agent_user_id`からactive userのemailを解決する。解決できなければ`ESTATE_AGENT_INBOX`へfallbackする。送信レスポンスには内部metadataを返さない。

### 5. `InquiryDispatcher`（StackPage互換・deprecated）

source: `business-libs/estate/src/InquiryDispatcher.tsx`

`estate:inquiry:submitted`をsubscribeし、受け取ったpayloadを指定endpointへPOSTするページutilityである。既定は`POST /api/estate/inquiries`。`bodyWrapKey`を指定すると`{[bodyWrapKey]: [payload]}`で送る。

`InquiryForm`はPOST成功後に`estate:inquiry:submitted`をemitする。一方、`SaleInquiry`は既定の`emitOnSubmit=true`でPOST**前**に同じeventをemitする。そのため`SaleInquiry`と`InquiryDispatcher`を併用すると必ず二重送信になる。`SaleInquiry`では`emitOnSubmit=false`にするか、`InquiryDispatcher`を配置しない。component registryではdeprecated扱いである。

## API別の送信内容と宛先

### `POST /api/estate/inquiries`

host route: `jibunsee-react/apps/host/src/app/api/estate/inquiries/route.ts`

1. public requestを受ける。login cookieは不要
2. `propertyIds`／`property_id`を抽出
3. Ghost Content APIへ`estateinquiries`として転送
4. Ghostがpublished property、staff、受付番号をserver-sideで解決
5. DB保存後、staff通知を送り、その後に顧客確認メールをbest-effort送信
6. `metadata.notifications`へstaff／customerの送信結果を記録

`InquiryForm`がhostへPOSTする形は次のとおり。`propertyPrice`／`propertyAddress`や`properties[].price`など、表にない項目もあり得るため、これは主要項目の例である。

```json
{
  "name": "顧客名",
  "email": "顧客email",
  "phone": "電話番号",
  "message": "問い合わせ本文",
  "propertyId": "主物件ID",
  "propertyIds": ["物件ID"],
  "properties": [{"id": "物件ID", "title": "表示名", "address": "住所"}],
  "submittedAt": "ISO日時"
}
```

`SaleInquiry`がhostへPOSTする形は別で、物件IDリストではなく、査定固有の入力を送る。

```json
{
  "name": "顧客名",
  "email": "顧客email",
  "phone": "電話番号",
  "address": "査定物件住所",
  "propertyType": "house",
  "approxSqm": "70",
  "message": "査定依頼の本文",
  "promoCode": "任意",
  "source": "sale-assessment",
  "inquiry_type": "valuation",
  "agent_user_id": "opaque Ghost user id"
}
```

host routeが受け取り、Ghost Content APIへ変換して転送する形は次のとおり。

```json
{
  "name": "顧客名",
  "email": "顧客email",
  "phone": "電話番号",
  "message": "問い合わせ本文",
  "property_ids": ["物件ID"],
  "inquiry_type": "general|valuation|renovation_consultation",
  "referrer_url": "参照元",
  "agent_user_id": "opaque Ghost user id"
}
```

`agent_user_id`は`SaleInquiry`／`AgentCard`でのみ使うrecipient解決専用値である。`/api/estate/inquiries`では列保存前に除去され、`/api/estate/agent-contact`では`agent_contact` metadataにopaque idとして保存される。`InquiryForm`は`agent_user_id`を送らない。

### `POST /api/estate/agent-contact`

host route: `jibunsee-react/apps/host/src/app/api/estate/agent-contact/route.ts`

Ghostの`estateAgentContactPublic.add`へ転送し、保存→staff通知→顧客確認（best-effort）の順で処理する。staff通知が失敗するとAPIはerrorになるが、保存済みの`estate_inquiries`レコードは残る。staff通知が成功した後の顧客確認失敗はbest-effortとして記録する。

### `POST /api/estate/inquiries/:id/resend-confirmation`

顧客確認メールだけを再送する。staffへは再通知しない。`/api/estate/inquiries`経路は保存済み`metadata.notifications.customer.replyTo`を優先して初回と同じ宛先へ送る。emailを訂正した場合は`estate_inquiries.email`を更新し、resend回数をmetadataで制限する。AgentCard（`inquiry_type=agent_contact`）にはこのresend endpointはなく、保存済み`metadata.recipient_email`を運用確認に使う。

## staff向けメールの実体

### 物件問い合わせ・査定・リフォーム

`estateInquiriesPublic.add`のstaff通知は次の構造で送る。

| mail項目 | 値 |
|---|---|
| `to` | property staff／`agent_user_id`解決結果／fallbackの`ESTATE_AGENT_INBOX` |
| `replyTo` | 顧客の`inquiry.email` |
| subject | 受付番号、問い合わせ種別、顧客名 |
| body | 受付番号、顧客名、`Email`、電話、物件名／住所、メッセージ |

### AgentCard

`estateAgentContactPublic.add`のstaff通知は次の構造で送る。

| mail項目 | 値 |
|---|---|
| `to` | `agent_user_id`で解決したactive Ghost user email、または`ESTATE_AGENT_INBOX` |
| `replyTo` | 顧客の入力email |
| body | 担当者名、顧客名・かな、会社、Email、電話、問い合わせ内容 |

### 返信相手を決める手順

1. staffが受け取った通知メールでは、`Reply-To`を確認する。通常は顧客emailである
2. headerが失われている場合は本文の`Email:`を使う
3. それでも分からない場合は受付番号で`estate_inquiries`を検索する
4. 物件問い合わせなら`estate_inquiry_properties`→`estate_property_staff`→`users.email`を確認する
5. 査定の`agent_user_id`自体は`estate_inquiries`の列へ保存されないが、customer `replyTo`はmetadataから確認できる
6. AgentCardも`estate_inquiries`の`agent_contact`レコードとmetadataに保存される。受信メールを失った場合は保存済み`metadata.recipient_email`を確認する

## DBで確認できるもの／できないもの

### `estate_inquiries`

`id`, `property_id`, `name`, `email`, `phone`, `message`, `inquiry_type`, `status`, `reference_code`, `referrer_url`, `metadata`, `created_at`, `updated_at`などを持つ。

### `estate_inquiry_properties`

複数物件問い合わせの`inquiry_id`と`property_id`、server-sideで解決した`internal_inquiry_id`, `property_name`, `address`を持つ。

### `estate_property_staff`

`property_id`と`users.id`を結ぶ。`is_primary=true`のstaffを優先し、primaryが無ければその物件のstaffを使う。

### metadataの保存先

| 経路 | 保存される代表宛先／状態 | 保存されないもの |
|---|---|---|
| `/api/estate/inquiries` | `metadata.notifications.customer.replyTo`、staff／customerの成否・件数 | staff通知の全recipient一覧、SaleInquiryの元`agent_user_id` |
| `/api/estate/agent-contact` | `metadata.recipient_email`、`metadata.agent_user_id`、`inquiry_type=agent_contact` | staff通知の全recipient一覧 |

`AgentCard`の顧客確認メールのReply-Toは、保存された`metadata.recipient_email`と同じ解決済みstaff／fallback宛先である。

### 現在保存されないもの

- staff通知へ送った全staff emailの一覧
- 送信時のstaff通知全recipientの履歴

DBから顧客返信の代表宛先は確認できるが、staff通知の全recipient一覧まで監査する要件がある場合は、notification時点のrecipient email一覧と解決理由を専用notification tableへ保存する必要がある。AgentCardは保存を先に行うため、staffメール送信が失敗しても`estate_inquiries`のレコードは残る。ただし現在はその失敗状態をAgentCardのmetadataへ更新記録していない。

## 参照元

- UI package（repository `business-libs`）: `estate/src/InquiryForm.tsx`
- UI package（repository `business-libs`）: `estate/src/RenovationInquiryForm.tsx`
- UI package（repository `business-libs`）: `estate/src/SaleInquiry.tsx`
- UI package（repository `business-libs`）: `estate/src/AgentCard.tsx`
- UI package（repository `business-libs`）: `estate/src/InquiryDispatcher.tsx`
- host API（repository `jibunsee-react`）: `apps/host/src/app/api/estate/inquiries/route.ts`
- host API（repository `jibunsee-react`）: `apps/host/src/app/api/estate/agent-contact/route.ts`
- host API（repository `jibunsee-react`）: `apps/host/src/app/api/estate/staff-users/route.ts`
- Ghost endpoint（repository `Ghost`）: `ghost/core/core/server/api/endpoints/estate-inquiries-public.js`
- Ghost endpoint（repository `Ghost`）: `ghost/core/core/server/api/endpoints/estate-agent-contact-public.js`
- Ghost schema（repository `Ghost`）: `ghost/core/core/server/data/schema/schema.js`
- 実装PR: [Ghost #152（Reply-To）](https://github.com/aidabo/Ghost/pull/152)、[Ghost #153（AgentCard保存）](https://github.com/aidabo/Ghost/pull/153)
