專利地圖資料工作結案 — 2026-12-29（v2.21.0）

以本節為準；以下各節是當時的紀錄，內文的「845 筆」「A、B、C 均未結案」「等待發布授權」都已過時，保留作歷史。

- 現況：851 筆不同公報＝462 筆歷史案卷＋389 筆來源核實公報。首頁核對 462/462；389 筆都有 Claim 1 導讀。資料已於 2026-12-11 起分批發布。
- A（書目與導讀補件）：停止。可計數的書目與 Claim 1 都完成了；剩下的公司專利總清單與全球同族沒有可核對的總數。
- B（探索索引補件）：停止。索引有 4,301 件，830 件已收錄、3,471 件未收錄；未收錄不等於已證實的缺口，索引保留在頁面上。
- C（統計與證據分層）：完成，已上線。
- 仍開放的限制：歷史案卷中 442 筆的技術說明還沒逐件對照原文，其中 177 筆是同類專利共用的說明；卡片上都有標示。2026-12-29 重讀 20 筆，其中 12 筆改寫、8 筆的權利項頁碼有誤。
- 之後只在有具體需要時處理單筆，例如新增一家廠商，或讀者回報錯誤。

---

專利地圖資料補完 M1（Legacy 首頁 462/462、US10910561B1 Claim 1 383/383、公司揭露 16 家、待重讀標記 35 筆）— 2026-12-13

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本次完成四項核心資料補完：（一）Legacy 剩餘 3 筆首頁核對（GAP-D1，稽核檔 `legacy-front-page-gap-d1-audit.json`）：下載並實測 `US9431127B2`（7,243,294 bytes，SHA-256 `ccc2996c...`）與 `US9460807B2`（8,172,189 bytes，SHA-256 `9ff12000...`）原件，確認兩案首頁僅列 (71)/(72) Shine C. Chung 而未印載 (73) 受讓人，均改為 `identityRole: "inventor"`、`assignee: null`、`printedAssigneeStatus: "not-listed"`，並補上 `frontPageSource`、`metadataReview`（含 `inventors` 與 `printedAssigneeStatus`）及更正原不實 `correctedFrom`／`researchSources` 註記（其中 `US9431127B2` 依第 1 頁 `(63)` 最早印載日更正 `priorityDate` 為 `2011-02-14`；`US9460807B2` 依第 2 頁 `(60)` 續頁驗證 `2010-08-20`）；下載並實測 `US6724241B1`（1,156,900 bytes，SHA-256 `c7f63e4c...`），更正首頁 `(73)` 受讓人為 `Atmel Corporation`、`(75)` 發明人為 `Lorenzo Bedarida; Simone Bartoli; Stefano Sivero`、`(30)` 優先權日為 `2002-10-25`，並保留於 `sst-superflash-family` 附雙語 `attributionNote`。至此 `baseline-legacy` 首頁核對達 **462 / 462（100%）**。（二）`US10910561B1` Claim 1 原文導讀補齊（GAP-D2，稽核檔 `crossbar-us10910561b1-claim1-review-audit.json`）：以 600 dpi 頁面影像（PDF 第 30 頁第 20 欄第 64–65 行）與 Google Patents 官方 XML/HTML 對照，確認第三個切換材料字形明確為 `AlO_x`（`NiO_x, WO_x and AlO_x, where 0<x<2`），補入完整雙語 `claimReview` 並對齊附圖 1–3 與說明書邊界，使 `source-verified` Claim 1 導讀達 **383 / 383（100%）**。（三）補入 `adesto`（2019 Form 10-K，截至 2019-12-31 累計 219 件已授權、50 件待審）與 `macronix`（2025 年報，截至 2025-12-31 累計 9,911 件獲證、>1,100 件申請中）之官方 `companyDisclosures`，釐清 `impinj` 與 `impinj-aeon` 對應，並將 `companyDisclosures.reviewedOn` 與 `asOf` 更新為 `2026-12-13`。（四）交叉比對 L1–L13 題名或發明人實質更正但尚未重讀技術摘要之 `baseline-legacy` 紀錄，於中英文 JSON 同步標記 `summaryReviewStatus: "needs-reread"` 共 35 筆（含 L1/L13 之 7 筆 eMemory、L2 2 筆、L4 6 筆、L6 5 筆、L7 3 筆、L9 4 筆、L10 3 筆與 L11 5 筆；L12 `US9129676B2` 已有 Claim 1 原文摘要及 L3 同義補全字詞未列）。

---

舊紀錄首頁核對第十三批 L13（eMemory 7 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 eMemory 名下剩餘 7 筆（含申請公開案 1 筆），依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 452 筆增為 459 筆，尚餘 3 筆。題名與發明人：US10797063B2（Single-poly nonvolatile memory unit；Hsueh-Wei Chen 等 4 人）與 US11055065B2（PUF-based true random number generation system；Chih-Min Wang）首頁題名與發明人和紀錄完全不同，依首頁更正，中文題名依首頁重譯。兩筆舊註記聲稱已核對發明人，比照 L1 裁決改寫註記；技術摘要原樣保留並列入日後重讀。 優先權日：依首頁 (60) 更正 US10797063B2（2018-01-10）、US11055065B2（2018-04-18）。US9601501B2 首頁 (63) 關聯申請資料延續至次頁，比照 L8 保留現值，不列入 `metadataReview.fields`。 申請公開案：US20250024668A1 為 A1，首頁只印 (71) 申請人 eMemory Technology Inc.，`identityRole` 維持 applicant；`publicationDate` 為 (43) 日期，`grantDate` 維持「—」；首頁發明人姓氏大寫，紀錄維持一般大小寫。 首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，7 筆接受、必改 0。

---

舊紀錄首頁核對第十二批 L12（Weebit 10 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Weebit 名下 10 筆（含 Sharp Laboratories of America 1 筆、William Marsh Rice University 2 筆、申請公開案 1 筆），依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 442 筆增為 452 筆，尚餘 10 筆。題名：依首頁更正 US9129676B2（原少了「as a switching element and methods for production and use thereof」），中文依首頁重譯；US20220122660A1 題名中的縮寫改為首頁的 1T2R、ReRAM。 受讓人：US12170110B2、US12131777B2、US12040017B2 依首頁補上「Ltd.」句點。Sharp 與 Rice University 三筆首頁所印受讓人與紀錄相同，廠商歸屬不變。 申請公開案：US20220122660A1 為 A1，`publicationDate` 為首頁 (43) 日期，`grantDate` 維持「—」，不列入 `metadataReview.fields`；首頁發明人姓氏大寫，紀錄維持一般大小寫。 優先權日：首頁所載日期皆與現值相符；US6849891B1 首頁未印，比照 L1 裁決保留現值（等於申請日）。 首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，10 筆接受、必改 0。

---

舊紀錄首頁核對第十一批 L11（Sidense 9 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Sidense 名下 9 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 433 筆增為 442 筆，尚餘 20 筆。題名：依首頁更正 US7755162B2（Anti-fuse memory cell）、US7764532B2（High speed OTP sensing scheme）、US7944727B2（Mask programmable anti-fuse architecture）、US8283751B2（Split-channel antifuse array architecture）、US8933492B2（Low VT antifuse device），原題名與首頁完全不同，中文依首頁重譯；US7511982B2 改為首頁大小寫。 發明人：依首頁 (75) 更正 US7764532B2、US7755162B2（Wlodek Kurjanowicz; Steven Smith）、US7944727B2、US8933492B2（Wlodek Kurjanowicz）。舊註記未聲稱核對發明人，不改。上述 5 筆題名不符的紀錄技術摘要原樣保留並列入日後重讀。 優先權日：依首頁 (60)/(63) 更正 5 筆：US7755162B2、US7764532B2、US8283751B2（2004-05-06）、US7944727B2（2006-12-22）、US8933492B2（2008-04-04）。 首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，9 筆接受、必改 0。

---

舊紀錄首頁核對第十批 L10（PUFsecurity 10 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 PUFsecurity 名下 10 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 423 筆增為 433 筆，尚餘 29 筆。題名：依首頁更正 US11487505B2、US11662978B2、US11870444B1，原題名與首頁不同，中文依首頁重譯。 受讓人：審查 r1 必改 4 筆「PUFsecurity Corp」依首頁更正為「PUFsecurity Corporation」（US11662978B2、US11893141B2、US11870444B1、US11487505B2）。 優先權日：首頁 (60)/(30) 所載日期皆與現值相符。 首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，r1 6 筆接受、4 筆必改（受讓人縮寫）已採納；複核 r2 10 筆接受、必改 0。

---

舊紀錄首頁核對第九批 L9（Floadia 10 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Floadia 名下 10 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 413 筆增為 423 筆，尚餘 39 筆。題名：依首頁更正 US9437736B2、US9318196B1（Non-volatile semiconductor memory device）、US9502109B2（Non-volatile semiconductor storage device）、US10074660B2（Semiconductor memory device），原題名多出描述字句，中文依首頁重譯。 發明人：US10074660B2「Teruo HATADA」依首頁改為「Teruo Hatada」（僅大小寫，不列重讀）。 受讓人：審查 r1 必改 5 筆「Floadia Corp」依首頁更正為「Floadia Corporation」（US9437736B2、US9502109B2、US10074660B2、US9318196B1、US9842650B2）。 優先權日：首頁 (30)/(63) 所載日期皆與現值相符；US9318196B1 首頁未印，比照 L1 裁決保留現值（等於申請日）。 首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，r1 5 筆接受、5 筆必改（受讓人縮寫）已採納；複核 r2 10 筆接受、必改 0。

---

舊紀錄首頁核對第八批 L8（Attopsemi 9 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Attopsemi（上峰科技）名下 11 筆中的 9 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 404 筆增為 413 筆，尚餘 49 筆。題名：9 筆改為首頁大小寫（原為逐字大寫的 Title Case），US10923204B2 保留首頁拼字「testible」。 受讓人：8 筆原值帶有說明文字（英文「— Granted Patent Assignee」或「— assignee on the issued front page」，中文另有「上峰科技 」前綴與「— 核准公報首頁受讓人」），依首頁 (73) 統一為「Attopsemi Technology Co., Ltd.」；中文名稱「上峰科技」仍見於本廠商名稱。US9711237B2、US10923204B2 原缺 `publicationDate`、`publicationType`、`identityRole`，依首頁補上（grant、(45) 日期、assignee）。 優先權日：依首頁 (60)/(63) 更正 US9496265B2（2010-12-08）、US9824768B2（2015-03-22）、US11615859B2（2017-04-14）。6 筆首頁 (63) 關聯申請資料延續至次頁、最早日期不在首頁（US9711237B2、US10923204B2、US10229746B2、US10249379B2、US10586832B2、US10916317B2），由主控決定保留現值 2010-08-20、不列入 `metadataReview.fields`，註記寫明。 暫不處理：US9431127B2、US9460807B2 首頁未印 (73) 受讓人（申請人為發明人本人），本批不動，留待專案擁有者決定。 US9431127B2、US9460807B2 首頁未印受讓人，留待專案擁有者決定。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，9 筆接受、必改 0。

---

舊紀錄首頁核對第七批 L7（nscore 11 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 nscore 名下 11 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 393 筆增為 404 筆，尚餘 58 筆。更正 US7630247B2 題名與 US7639546B2、US7791927B1 題名大小寫；依首頁補上 US7483290B2、US7518917B2 漏列的共同發明人（技術摘要列入日後重讀）。10 筆首頁未印載的優先權日比照 L1 裁決保留現值，其中 US7791927B1、US7639546B2 保留值與首頁任何日期不符，已註記。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，11 筆接受、必改 0。

---

舊紀錄首頁核對第六批 L6（Impinj-AEON 11 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Impinj-AEON 名下 11 筆（含 Virage Logic、Synopsys 承繼紀錄），依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 382 筆增為 393 筆，尚餘 69 筆。更正 US7355914B2 題名與 US7263016B1 題名大小寫；依首頁更正 US7221596B2、US7474568B2、US7679957B2、US7715236B2 發明人（技術摘要列入日後重讀）；依首頁 (60)/(63) 更正 6 筆優先權日。2 筆首頁未印載的優先權日比照 L1 裁決保留現值（US6853583B2、US7355914B2）。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，11 筆接受、必改 0。

---

舊紀錄首頁核對第五批 L5（Kilopass 11 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Kilopass 名下 11 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 371 筆增為 382 筆，尚餘 80 筆。US9754641B1、US9959934B2 題名改為首頁大小寫；US6667902B2、US6798693B2、US6856540B2、US6940751B2 受讓人依首頁更正為 Kilopass Technologies, Inc.；依首頁 (60)/(63) 更正 5 筆優先權日（US6667902B2、US6856540B2、US6940751B2、US9852805B2、US9887201B2）。5 筆首頁未印載的優先權日比照 L1 裁決保留現值（US6777757B2、US6798693B2、US7471540B2、US9754641B1、US9959934B2），其中 US9959934B2 保留值與首頁任何日期不符，已註記。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，11 筆接受、必改 0。

---

舊紀錄首頁核對第四批 L4（Everspin 12 筆）— 2026-12-12

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Everspin Technologies 名下 12 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 359 筆增為 371 筆，尚餘 91 筆。更正 US6760266B2、US11004899B2、US7605437B2、US7932571B2、US8216703B2、US8923041B2 的題名與 US6693824B2 題名大小寫；US6693824B2 受讓人依首頁由 Freescale 更正為 Motorola, Inc.（仍歸 Everspin）。8 筆首頁未印載的優先權日比照 L1 裁決保留現值（US6545906B1、US7932571B2、US6693824B2、US6760266B2、US8497538B2、US7605437B2、US8216703B2、US11004899B2），其中 US6693824B2、US6760266B2 的保留值與首頁任何日期不符，已註記。US6760266B2 技術摘要列入日後重讀。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，12 筆接受、必改 0。

---

舊紀錄首頁核對第三批 L3（SST 11 筆）— 2026-12-11

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 SST 名下 11 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 348 筆增為 359 筆，尚餘 103 筆。更正 US5910914A、US7668013B2、US7868375B2 的題名；5 筆首頁未印載的優先權日比照 L1 裁決保留現值（US5029130A、US5910914A、US7668013B2、US8384147B2、US8488388B2）。US6724241B1 首頁受讓人為 Atmel Corporation，依專案擁有者裁決另案處理。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），以全部最終值對照影像，11 筆接受、必改 0。

---

舊紀錄首頁核對第二批 L2（YMC 12 筆）— 2026-12-11

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批取 Legacy477 未核對 legacy 中 Yield Microelectronics Corp. 的 12 筆，依公報首頁加上核對紀錄；有首頁核對紀錄的 legacy 由 336 筆增為 348 筆，尚餘 114 筆。更正 US12250810B2、US8305808B2 的題名；8 筆首頁未印載的優先權日比照 L1 裁決保留現值（US7099192B2、US9240242B1、US9281312B2、US9318208B1、US7423903B2、US10141057B1、US10685716B1、US8305808B2）。複核另補正 L1 紀錄 US6678190B2 英文題名的 EPROM 大小寫。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），12 筆接受；L1＋L2 最終值複核 26／27 接受、必改 1 已採納。

---

舊紀錄首頁核對第一批 L1（eMemory 15 筆）— 2026-12-11

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata，其中 382 筆有 Claim 1 review。本批從 Legacy477 未核對的 141 筆 legacy（沒有本機原件）中取 eMemory 15 筆，依公報首頁加上核對紀錄並更正書目欄位；有首頁核對紀錄的 legacy 由 321 筆增為 336 筆，其餘 126 筆待後續各批（依公司分批，約 15 筆一批）。更正：US9324381B2、US9508447B2、US9799410B2、US7417897B2、US7405972B1、US6483366B2。專案擁有者 2026-12-11 裁決保留 5 筆首頁未印載的優先權日（US6678190B2、US6914825B2、US6920067B2、US7405972B1、US8199578B2），並改寫 5 筆不實的 correctedFrom 註記；這 5 筆（US7405972B1、US7417897B2、US9324381B2、US9508447B2、US9799410B2）的技術摘要未重新判讀，列待重讀。首頁讀取＝Gemini 4 Neon (Medium)；非作者審查＝Gemini 4 Hydrogen (High)（同廠商），15 筆接受、必改 0。本機提交、未推送。

另記：網站上所有 legacy 紀錄（含已有首頁核對者）都顯示「Legacy record · not reverified」，標籤只看 recordStatus；是否區分留待專案擁有者另案決定。

---

發布前本機路徑清理第二輪 — 2026-12-09

本次不改任何資料紀錄；數字維持 845／462／383／382。第一輪（提交 1fa54cf）只處理四個檔：當時用來盤點的搜尋式漏掉了 JSON 內以跳脫反斜線寫成的路徑，「專利地圖與資料目錄已無本機路徑」的說法有誤。本輪依專案擁有者 2026-12-09「照建議執行 給你判斷」，用同一套規則處理 docs/research/patent-map 下所有仍含本機使用者資料夾路徑的已追蹤檔，以及兩份廠商專利地圖資料檔：共 135 個檔、155,803 處路徑前綴（任務資料夾前綴刪除、工作區改為「[workspace]」、使用者資料夾改為「[home]」）。其他內容不變，JSON 結構與非字串值逐一比對相同；衍生產物由儲存庫自己的建置重新產生。進度帳冊與修訂紀錄內文中專案擁有者的名字改為「專案擁有者」（19 處），與較新的紀錄寫法一致。

已知事項：部分稽核檔記有其他稽核檔的位元組數與雜湊（例如來源綁定的 rAuditBinding，附有當時的提交編號），這些是清理前的位元組，可在提交 1fa54cf 或紀錄所附的提交取回，紀錄維持原樣。origin/main 上既有、不屬專利地圖的檔案（簡報腳本與驗證工具的預設路徑、兩份紀錄文件、SharePoint 匯入資料等）不在本次範圍。

---

發布前本機路徑清理 — 2026-12-09

本次不改任何資料紀錄；數字維持 845／462／383／382。依專案擁有者 2026-12-09「照之前做法處理」，比照 2026-12-07 來源稽核檔補提交的做法，把本分支四個專利地圖檔中的本機路徑前綴機械替換掉：本帳冊（82 處、55 行）、sup128-batch04-macronix-part1-audit.json（78 處）、sup128-batch05-macronix-part2-audit.json（81 處）、ymc-official-pdf-followup-audit.json（1 處）。任務資料夾前綴刪除，只留相對路徑；工作區改為「[workspace]」；使用者資料夾改為「[home]」。其他內容不變，JSON 結構與非字串值逐一比對相同；本帳冊歷史快照段落中的路徑前綴也一併替換，其餘字元不變。

已知事項：special-and-cross-vendor-cases-audit.json 的 sourceInputs 記有兩份 sup128 稽核檔在 2026-11-07 的位元組數與雜湊，屬當時的快照，替換後不再相符，該紀錄維持原樣。origin/main 上既有的四個非專利地圖檔（簡報腳本、驗證工具、兩份紀錄文件）仍含本機路徑，其中兩個是程式的預設路徑，不在本次範圍。內文中提及專案擁有者名字之處未更動。

---

第四個文字更正批（FED 五案）實際進度 — 2026-12-08

本批不新增公報，也不新增 Claim review；數字維持 845／462／383／382，待深度審查仍為 1 筆（US10910561B1 維持排除）。範圍是第二個文字更正批留下的已知限制：US7211854B2、US7268044B2、US7274064B2、US7280394B2、US7301802B2 五案的說明書摘要原本只對開關 30 寫出「較佳」（preferably）。原頁影像上 FED1 至 FED12 十二個開關連接句都印有「preferably physically and electrically connected」，開關板連接句則沒有；本批把奇數號與偶數號元件的開關連接都寫成「較佳以實體及電性方式」連接，開關板連接維持不帶限定語。請求項 1 的逐字內容、來源與結構化欄位都沒有變動；沒有刪除公開文字中的事實陳述。稽核紀錄在 text-correction-batch-4-20261208-audit.json，各案原批次稽核檔的紀錄另加 textCorrections。

同時完成第二批十個 OCR 案的原頁抽核：有修正項的八案共 12 項，引句都在原頁找到；4 句掃描引句被截斷，但已提交的文字是依整句寫的；已提交文字與原頁沒有不符。US12165684B2、US11908513B2 在第二批沒有修正項。

讀取與審查：原頁讀取＝Gemini 4 Neon (Medium)（Google，經 Antigravity）；主控在 US7274064B2 PDF 第 151 頁抽核六個開關句。更正撰寫＝Claude 整合主控（Anthropic）。非作者審查＝Gemini 4 Hydrogen (High)（Google，經 Antigravity），與讀取者同廠商：五項的更正文字全部接受，3 項各有一個引句位置（欄或頁）要收窄，已在提案 e2 修正。沒有隔離審查。

已知限制：十二句只記頁與欄，沒有記行號。

---

Claim89 實際進度 — 2026-12-07

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim89 為 Claim88 保留的兩筆既有公報 US6369420B1、US6429075B2，各加上一筆有界的 Claim 1 review（claim-review-batch89），Claim review 數由 380 增為 382；沒有新增公報或 metadata 紀錄。兩案圖式頁標籤印為「2A-1」型，專案擁有者 2026-12-07 裁決窄幅放寬 R validator（scripts/patent-builder-helper.mjs 一行），取代 2026-11-20 G02 裁決中「不改 validator」的部分：圖式頁標籤另可為「數字＋一個字母＋連字號＋數字」，圖號仍取開頭數字，其他規則不變。其餘 1 筆尚無 Claim 1 review：US10910561B1 維持排除。

讀取與撰寫：原頁第一手讀取與完整稿＝Claude（Anthropic），2026-12-05；reviewer 段由主控以 Claim88 產生器衍生的版本產生（審查日 2026-12-07）。兩案請求項 1 與 2026 年 11 月 OpenAI API 讀值（gpt-6.1-sol）逐字相同。validator 改動由 Claude 撰寫。

審查狀況：本批沒有隔離審查。Gemini 4 Hydrogen (High)（Google，經 Antigravity）做兩次非作者審查：validator 改動必改 0、選改 2（說明性）；e2 兩案確認審查必改 0、選改 0，未做再確認。e3 只把 auditRef 指向本批稽核檔，沒有文字改動。

驗證：寫入前以放寬後的 validator 唯讀驗證 e3 兩案通過；以現行 validator 驗證則兩案在標籤處失敗（符合預期）。寫入後的結果見提交說明。未跑全測或全掃描。

已知限制：對齊圖以外的圖、附屬項範圍、法律狀態、家族與實測性能都未核實。

---

來源稽核檔補提交 — 2026-12-07

本次不改任何資料紀錄；數字維持 845／462／383／380。R 目錄中有 32 筆 source-reviewed 紀錄的 origin.sourceRef 指向 14 個從未提交的來源稽核檔，現依專案擁有者 2026-12-07 的決定補進 docs/research/patent-map/，讓這些參照有對應檔：stage14-nantero-source-audit.json、stage14-nantero-batch02／03／04-source-audit.json、stage14-everspin-source-audit.json、stage14-everspin-batch02-source-audit.json、stage16-source-audit.json、stage16-ememory-batch02-source-audit.json、stage17-additional-source.json、stage17-18-source-audit.json、stage17-sst-batch02-source-audit.json、stage17-kilopass-complete-source-audit.json、final-gap-additions-source-audit.json、crossbar-additional-source.json。

這些是去除本機路徑的版本：原檔共 318 處本機路徑，只把路徑前綴機械替換掉（任務資料夾前綴刪除，只留相對路徑；暫存資料夾改為「[temp]」；工作區改為「[workspace]」），其他內容不變，JSON 結構與非字串值逐一比對相同。檔中的相對路徑指向本機證據檔，這些證據檔沒有公開。原檔保留在本機任務資料夾。legacy 462 筆的 sourceRef 指向 git 提交 aab6e74，該提交存在，不需處理。

---

第三個文字更正批（Claim83、Claim87、Claim88 的選改點）實際進度 — 2026-12-07

本批不新增公報，也不新增 Claim review；數字維持 845／462／383／380，待深度審查仍為 3 筆。範圍是 Claim83、Claim87、Claim88 三批審查延到文字更正批的 35 個選改點（各批稽核檔的 optionalDeferredToTextCorrectionBatch）。採用 7 項、7 筆公報：US10803931B2 未涵蓋範圍的敘述改為與實際引用一致；US7623368B2 圖 1 段落行號範圍；US7161403B2 圖 3A、3D 標號數改為同時寫出現次數與不同標號數；US7365632B2 引句行號；US7566478B2 圖 3F 單位標示改記 300 dpi 讀值；US6392923B1 英文摘要補回「including」；US7543211B2 請求項 22 止行。請求項 1 的逐字內容、來源與結構化欄位都沒有變動；沒有刪除公開文字中的事實陳述。稽核紀錄在 text-correction-batch-3-20261207-audit.json，各案原批次稽核檔的紀錄另加 textCorrections，記更正前後的雜湊。

提案與審查：提案＝Gemini 4 Hydrogen (High)（Google，經 Antigravity），35 點中提出 26 項修改、9 項不改。審查＝Claude 整合主控（Anthropic），依專案擁有者 2026-12-07 的選擇，在 Antigravity 的 Claude 額度與 Codex 額度用完之後進行；被修改的原文也是 Claude 所寫，屬同廠商，不是隔離審查，也不是獨立審查。每個行號項目都在原頁影像上依印刷行號標記核對。結果：採用 5 項、修正後採用 2 項（另 1 項與已採用項重複）；8 項經原頁核對與事實不符而不採用（例如提案稱請求項 17、18 漏印「when」，原頁其實有印）；10 項不採用（行號標記落在兩行之間、兩種讀法都在「約」的範圍內，或屬各紀錄共用的固定句式）；不改的 9 項同意不改。

已知限制：US7161403B2 的標號清單沒有在圖式頁重新逐一計數，本批只改計數的寫法；reviewer 段固定句式的分號列舉維持原樣。

---

Claim88 實際進度 — 2026-12-05

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim88 為先前在缺口表保留的十一筆既有公報 US6570809B1、US6717206B2、US7244985B2、US6222765B1、US7543211B2、US9311980B1、US8513636B2、US7112493B2、US7161218B2、US7259410B2、US7304357B2，各加上一筆有界的 Claim 1 review（claim-review-batch88），Claim review 數由 369 增為 380；沒有新增公報或 metadata 紀錄。保留原因多為舊收尾工具不收某類既存讀值，改用原頁第一手讀取後不再適用。來源綁定 R 帳冊既有紀錄：十一案在三份 JSON 的 frontPageSource PDF 雜湊一致，且與本機 PDF 相同。其餘 3 筆尚無 Claim 1 review：US6369420B1、US6429075B2 的圖式頁標籤印為「2A-1」型，R validator 只收「2A」型，依 2026-11-20 G02 裁決回報、不改 validator，待裁決；US10910561B1 維持排除。

讀取與撰寫：原頁第一手讀取（請求項 1 與圖式）與完整稿＝Claude（Anthropic），2026-12-05；reviewer 段由主控以固定短格式產生器依各案紀錄產生，並列出 2026 年 11 月其他既存紀錄（Claude、Gemini、Grok Bot、Codex 讀取或草稿、Windows OCR），均未列入、未交給撰稿者。十案有 2026 年 11 月 OpenAI API 請求項 1 讀值（gpt-6.1-sol）可比：八案逐字相同；US7112493B2「non-volatilely」依原頁；US7259410B2 行末斷字「electro-/mechanically」無法由原頁判定連字號，照摘要連寫並列於未知事項。

審查狀況：本批沒有隔離審查。依簡化流程，Gemini 4 Hydrogen (High)（Google，經 Antigravity）對 e2 十一案做一次非作者確認審查：必改 4 項（3 案）；經原頁行號標記核對，採納 US7259410B2 一處多餘欄號與 US7543211B2 兩處段落行號範圍（以主控計數修正），其餘行號點不採納、理由記於稽核檔。e3 只改這兩案，同一審查者再確認一次：必改 0，並確認不採納之點主控正確。選改 18 項延到文字更正批。

驗證：寫入前以 R 自己的 validateClaimReview 唯讀驗證定稿 11 案通過；寫入後的結果見提交說明。未跑全測或全掃描。

已知限制：對齊圖以外的圖、附屬項範圍、法律狀態、家族與實測性能都未核實。

---

Claim87 實際進度 — 2026-12-05

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim87 在 B5 十五筆與 B3 兩筆既有公報 US7269047B1、US8705282B2、US6747310B2、US6205052B1、US6392923B1、US6418046B1、US6445612B1、US6835591B2、US6911682B2、US7335395B2、US9390790B2、US7187590B2、US7440328B2、US8094493B2、US8374019B2、US7206227B1、US7164603B2（定稿皆為 e2）各加上一筆有界的 Claim 1 review（claim-review-batch87），Claim review 數由 352 增為 369；沒有新增公報或 metadata 紀錄。來源依 2026-11-27 裁決綁定 R 帳冊既有紀錄：十七案在三份 JSON 的 frontPageSource PDF 雜湊一致，且與本機 PDF 相同。其餘 14 筆尚無 Claim 1 review。US10910561B1 維持排除。

讀取與撰寫：原頁第一手讀取（請求項 1 與圖式）與完整稿＝Claude（Anthropic），2026-12-05；reviewer 段由主控以固定短格式產生器依各案紀錄產生。七案另有 2026 年 11 月既存的 OpenAI API 讀值（gpt-6.1-sol）列為第二讀取，其中六案有請求項 1 讀值：四案逐字相同，US6392923B1「includiny」與 US6445612B1「magnotoresistive」兩案原頁照印、與文字層一致；其餘十案只有 2026-11-15 的 Claude API 讀值，影像尺寸不同、不列入。

審查狀況：本批沒有隔離審查。依簡化流程與精簡寫入路線，Gemini 4 Hydrogen (High)（Google，經 Antigravity）對 e2 十七案做一次非作者確認審查：必改 1 項，不採納（US7164603B2 圖式簡單說明行號，原頁行號標記顯示原文「第 3 至 24 行」正確，理由記於稽核檔）；文字沒有任何變更，依 8D 0035「位元組沒變的內容不重驗」未再確認。選改 2 項延到文字更正批。

驗證：寫入前以 R 自己的 validateClaimReview 唯讀驗證定稿 17 案通過；寫入後的結果見提交說明。未跑全測或全掃描。

已知限制：第 1–3 圖以外的圖、附屬項範圍、法律狀態、家族與實測性能都未核實。

---

Claim83 實際進度 — 2026-12-05

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim83 在 B4 其餘十六筆既有公報 US10803931B2、US7623368B2、US7248507B2、US9922715B2、US5572054A、US6329685B1、US7115901B2、US7115960B2、US7161403B2、US7365632B2、US7375369B2、US7566478B2、US7835170B2、US8102018B2、US8426839B1、US8203187B2（定稿皆為 e5）各加上一筆有界的 Claim 1 review（claim-review-batch83），Claim review 數由 336 增為 352；沒有新增公報或 metadata 紀錄。其餘 31 筆尚無 Claim 1 review。US10910561B1 維持排除。

讀取與撰寫：原頁第一手讀取＝Grok Bot（xAI），2026-12-01（lane E 六案另有其初稿）；完整稿（摘要、請求項分項、附屬項、說明書段落、圖式說明）＝Claude（Anthropic），2026-12-04；reviewer 段由主控依各案紀錄產生；e2 以後各版的修改＝Claude 整合主控。第二讀取沿用 2026 年 11 月既存的 OpenAI API 讀值（gpt-6.1-sol），本批沒有新做第二讀取。請求項 1 兩種讀值不一致的四案，以原頁為準：US5572054A 原頁印「asymmetrical」，US7248507B2 原頁的「voltaae」「ehanae」照印；另兩案只差記號寫法。

審查狀況：本批沒有隔離審查。依簡化流程（2026-12-04）與精簡寫入路線（2026-12-05）：Codex（OpenAI）於 2026-12-04 審完十案（必改共 7 項，主控對照原文後全數採納，即 e2），其餘六案因 Codex 用量上限未審。之後 Gemini 4 Hydrogen (High)（Google，經 Antigravity）對 e4 十六案做非作者確認審查：必改 5 項，採納 4 項（US10803931B2 圖號數 16 應為 15；reviewer 段的 dpi 子句不是每案都成立，十六案一律改寫），不採納 1 項（US8102018B2 的「11300N」等，400 dpi 影像顯示整個數字含末字皆為粗體，理由記於稽核檔）；改成 e5 後由同一審查者再確認一次，十六案必改 0，並接受不採納的理由。選改一律延到文字更正批。

驗證：寫入前以 R 自己的 validateClaimReview 唯讀驗證定稿 16 案通過；寫入後的結果見提交說明。未跑全測或全掃描。

已知限制：審查者都自述讀過指定範圍以外的作業規則檔（Codex 三次、Gemini 首輪），這些檔與專利內容無關。第 1–3 圖以外的圖、附屬項範圍、法律狀態、家族與實測性能都未核實。

---

Claim84 實際進度 — 2026-12-04

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim84 在六筆既有公報 US6633498B1、US11736285B2、US8441835B2、US6919592B2、US6924538B2、US7071023B2（定稿皆為 e9）各加上一筆有界的 Claim 1 review（claim-review-batch84），Claim review 數由 330 增為 336；沒有新增公報或 metadata 紀錄。其餘 47 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US10910561B1 維持排除。本批是 B4（22 筆）的第一批，依專案擁有者 2026-11-27 的核准，各案以本儲存庫已提交的目錄與帳冊紀錄為來源綁定（三個 PDF 雜湊彼此相同且與本地 PDF 相同）；請求項 1 用語在所引說明書段落中未出現者，摘要照請求項寫，並在說明書範圍一欄註明。

讀取與撰寫：原頁第一手讀取與初稿＝Grok Bot（xAI），2026-12-01；完整稿（附屬項、說明書段落、圖式說明）＝Claude（Anthropic），2026-12-02；reviewer 段與 e2 以後各版的修改＝Claude 整合主控。本批沒有新做請求項 1 的影像讀取；第二讀取沿用 2026 年 11 月既存的 OpenAI API 讀值，另由 Codex（OpenAI）在 2026-12-03 對 US6919592B2 的三張圖頁做一次新的讀取，標號與次數與本稿圖式說明一致。六案 Grok Bot 的請求項 1 謄錄與既存 OpenAI 讀值在空白正規化後逐字相同；主控在 2026-12-03 對六案請求項 1 原頁逐字對照。

審查狀況：本批沒有隔離審查。Gemini 4 Neon Medium（Google）審過完整稿 e1，其後的文字沒有送回 Gemini。Codex（OpenAI，未撰寫任何文字，但與既存第二讀取同一供應商）做非作者確認審查：前三案審 e7 檔（位元組與 e9 相同），必改 0；US6919592B2、US6924538B2 審 e7 時必改 2、3 項，改成 e8 後再確認必改 0；US7071023B2 審 e8 時必改 1 項（一段引句漏了同句的限定語 preferred method steps），改成 e9 後再確認必改 0。每案只做一次再確認。各次審查未採納的選改與理由記在稽核檔。Codex 三次執行自述曾讀取指定範圍以外的作業規則檔（與專利內容無關），照實記於稽核。主控的正式最終讀取不是隔離審查，本次沒有重讀附屬項與說明書段落全文。

驗證：收尾管線第 1–20 步通過；Gate 1（三項限定測試）第一次執行通過。之後的 Gate 2、guard 與 Gate 3 結果記在任務工作區的收據。未跑全測或全掃描。收尾工具由整合主控與 Claude 子工作階段撰寫，本批出到 t8（t7：只把先前的必改點算入收斂、加一個句式；t8：凡有已入列第二讀取的頁都附參考影像）；帳冊綁定模組由 Gemini 審過一次，綁定呼叫處與建置輸入建構器由 AGY 上的 Claude 做過靜態審查（與作者同一供應商）；其餘工具沒有經過作者以外的審查。

已知限制：US7071023B2 Figure 2MM 密集引線的終點與 Figure 3A 的 320 是否加底線未確定；US6919592B2 PDF 第 27 至 33 頁沒有原生文字層，完整稿以 OCR 副本為讀取輔助、以頁面影像為準。留給文字更正批：「No new image reading was made in this batch」一句（本批五案）可能被單獨誤讀；US6633498B1 reviewer 段「optional points」應為單數；公開文字內的任務資料夾相對路徑。

---

第二個文字更正批（Claim41 至 Claim59）實際進度 — 2026-12-02

本批不新增公報，也不新增 Claim review；數字維持 845／462／383／330，待深度審查仍為 53 筆。內容是補回 Claim41 至 Claim59 各批說明書摘要漏掉的限定語與情態詞：45 筆公報、115 項、244 處，全部在說明書摘要（specificationBoundary）一欄。請求項 1 的逐字內容、來源、圖式清冊、結構化欄位與其他文字欄都沒有變動；沒有刪除公開文字中的事實陳述。稽核紀錄在 text-correction-batch-2-20261202-audit.json，各案原批次稽核檔的紀錄另加 textCorrections，記更正前後的雜湊。

依據與範圍：Grok Bot（xAI）2026-12-01 對 19 批、77 案的掃描列出 116 條遺漏（A 類：embodiment、preferably、for example、such as、約、實質上、至少、一或多個、sufficient、depending on 等限定語 86 條；B 類：原文 may／can 被寫成肯定句 30 條），本批全部更正；另加 2026-12-01 追加的 7 項圖式限定語（In the embodiment shown、In the illustrated example、Under certain preferred embodiments as shown in FIGS. 2A-B 等）。

已知限制：（一）77 案中有 10 案沒有文字層檔，掃描用的是 OCR 讀值；其中 7 案在本批有更正（US7211854B2、US7264990B2、US7268044B2、US7269052B2、US7274064B2、US7280394B2、US7301802B2），依據只有掃描的引句，原頁影像本批沒有重看。（二）五筆 FED 案（US7211854B2、US7268044B2、US7274064B2、US7280394B2、US7301802B2）同一句涵蓋十二個元件，引句只有開關 30 一處；本批只就開關 30 補上「preferably physically and electrically connected」，其餘元件的同類敘述未補，留待讀原頁後處理。（三）US7264990B2 與 US7269052B2 的引句被截斷，只補掃描列出的限定語。

撰寫與審查：更正文字＝Claude 整合主控（Anthropic），依掃描引句撰寫，引句被截斷處由主控回文字層補讀；工具與執行＝整合主控。文字審查＝Gemini 4 Neon Medium（Google），與撰寫者不同供應商，只看文字、不能看原頁影像。該審查看完 115 項，列出必改 10 項、建議 2 項，全部處理；處理後的文字沒有再送回審查者。本批沒有隔離審查。主控在最終脈絡中重讀了經審查後修改的 24 處，其餘只做接縫掃描。

驗證：候選檔以計數的逐字替換建立，並反向還原比對；兩份資料檔以儲存庫驗證器驗過，七個衍生產物重新產生並確認專利地圖以外的內容不變；寫入後以既有的套用後檢查器核對 845／383／330。未跑全測或全掃描。工具沒有經過作者以外的審查。本機提交；未推送。

---

文字更正批實際進度 — 2026-12-02

本批不新增公報，也不新增 Claim review；數字維持 845／462／383／330，待深度審查仍為 53 筆。內容是更正已提交的 Claim review 文字與稽核紀錄：38 筆公報、88 項文字更正（241 處），另補 Claim80 稽核檔的確認審查紀錄，並改寫 Claim82 稽核檔的一句話。請求項 1 的逐字內容、來源、圖式清冊與結構化欄位都沒有變動；沒有刪除公開文字中的事實陳述。稽核紀錄在 text-correction-batch-20261202-audit.json，各案原批次稽核檔的紀錄另加 textCorrections 一欄，記更正前後的雜湊。

更正的種類：（一）補回說明書原文有、公開摘要漏掉的限定語（can／may、in a specific embodiment、one or more、depending on the application、for example 等），以 Crossbar 各批為主；（二）把公開文字裡的內部作業代號改成白話說明，代號留在稽核檔；（三）排版、空格與中文語句；（四）把來歷句與審查範圍寫得更準確（Claim78、Claim79、Claim81、Claim82 各案）。Claim80 五筆公報的公開文字稱「撰寫者以外的確認審查記錄於稽核檔」，提交時稽核檔漏了這些紀錄，本批補入，公開句未改。Claim82 稽核檔原有一句把主控審查的涵蓋範圍寫得偏寬，本批改為照實分案敘述。

範圍依專案擁有者 2026-11-27 與 2026-12-02 的核准：2026-12-01 的 70 項提案、Claim81 與 Claim82 累積的項目、Claim80 稽核補記。Claim41 至 Claim59 的 109 組發現留待下一個更正批。US7447060B2 的附屬項 8 敘述（原保留給 Claude 以外的審查者）經 Gemini 對文字層確認有據後採用；該頁影像本批未重看。

撰寫與審查：70 項提案＝Grok Bot（xAI）；補充 19 項與稽核句＝Claude 整合主控（Anthropic）；工具與執行＝整合主控。文字審查＝Gemini 4 Neon Medium（Google），與兩位撰寫者不同供應商，只看文字、不能看原頁影像，其中三筆 Claim82 案件的更正涉及它自己先前寫的草稿。該審查列出必改 15 項、建議 3 項，全部採納；採納後的文字由主控依同一原文句子寫定，沒有再送回審查者。本批沒有隔離審查，也沒有重新讀原頁影像。

驗證：候選檔以計數的逐字替換建立，並反向還原比對；兩份資料檔以儲存庫驗證器驗過，七個衍生產物重新產生並確認專利地圖以外的內容不變；寫入後以既有的套用後檢查器核對 845／383／330。未跑全測或全掃描。工具由整合主控撰寫，沒有經過作者以外的審查。本機提交；未推送。

---

Claim82 實際進度 — 2026-12-02T06:37:45Z（提交時間）

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim82 在三筆既有公報 US6801456B1、US5386158A、US6861315B1（定稿皆為 r5）各加上一筆有界的 Claim 1 review（claim-review-batch82），Claim review 數由 327 增為 330；沒有新增公報或 metadata 紀錄。其餘 53 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US10910561B1 維持排除。US5386158A 與 US6861315B1 屬「圖數少於三」，附完整圖式清冊；兩案圖紙印的是小寫圖名，公開資料照原頁記載。

程式修改（一行）：scripts/patent-builder-helper.mjs 第 174 行，圖紙標籤的字母類別由 [A-Z] 改為 [A-Za-z]，使驗證器接受原頁印的小寫圖名；依專案擁有者 2026-12-02 的核准，範圍只限這一行。Codex（OpenAI）做過靜態審查（必改 0；未執行）。修改後同一張圖紙若同時記「2A」與「2a」兩個標籤都會被接受；本批資料沒有這種情形。

讀取與比對：原頁第一手讀取＝Grok Bot（xAI）；本批沒有新做影像讀取，第二讀取沿用 2026 年 11 月的讀值（AGY Gemini 4 Hydrogen High、OpenAI 歷史 API 讀值、Claude 原頁讀取）。Grok Bot 的請求項 1 謄錄與 11 月的 Claude 原頁讀取三案皆逐字相同。US5386158A 的 AGY 請求項 1 讀值漏八個詞，留為異議紀錄；US6801456B1 的 AGY 請求項 1 讀取於 11 月因內容過濾中止、沒有讀值，未重送。請求項 1 與 PDF 文字層的收尾比對 116 筆差異皆為文字層問題。提早收尾關卡 81 項通過。

審查狀況：本批沒有隔離文字審查，也沒有 Anthropic 以外的文字審查。r2 由本機 Claude Code 做確認審查（必改 0）；r3 的文字審查、r4 的核對與正式最終讀取由 Claude 整合主控做——主控與 11 月的原頁讀取者、確認審查者同屬一家供應商，且看過三案原頁，所以不是隔離審查。原排定的 Codex 隔離文字審查因用量上限中止，沒有產出結果。主控的審查對 US5386158A、US6861315B1 未變更的說明書敘述沒有逐句回文字層或原頁重核；三案附屬項內容未對原頁核對。

驗證與內容接受分開記錄：收尾管線第 1–27 步通過。Gate 1（三項限定測試）第二次執行通過（第一次 3 項過 2，失敗證據保留並綁入測試收據）；Gate 1 跑的是修改前的驗證器，對兩個小寫圖名案只確認「恰因圖名標籤被拒、其餘皆過」，照印的完整驗證在 Gate 2 與 Gate 3。Gate 2 第三次執行通過（前兩次因主控的衍生與操作失誤在同一斷言失敗，未產生候選）。guard-verify、guard-apply 通過（claim82-apply-receipt.json，325 個檔案項目，845／462／383／330）；Gate 3 postcheck 通過。未跑全測或全掃描。工具前段由 Gemini 4 Neon Medium 與 Codex 撰寫，後段由整合主控自 Claim81 工具以計數替換衍生；都沒有經過作者以外的審查。

任務工作區證據：claim82-apply-receipt.json；claim82-post-apply-check.json；claim-review-batch82/local-test-receipt.json；claim82-integration/gate2-run-history.json。提交 0aa9155（本機；未推送）。

---

Claim81 實際進度 — 2026-12-02T00:28:19Z（提交時間）

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim81 在兩筆既有 Crossbar 公報 USRE46335E1（定稿 r6）與 US8168506B2（定稿 r7）各加上一筆有界的 Claim 1 review（claim-review-batch81），Claim review 數由 325 增為 327；沒有新增公報或 metadata 紀錄。US8168506B2 是 Claim79 因「單一圖名加子圖標記」比對規則未定而擱置的案件，依專案擁有者 2026-11-27 的裁示放行（子圖標記 (a)／(b) 視為涵蓋該圖；公開文字照原頁）；USRE46335E1 依同日裁示的再發證來源規則。

讀取、審查與限制：原頁第一手讀取與 r1–r5＝Grok Bot（xAI）；r6、r7＝Gemini 4 Neon Medium（Google）；USRE46335E1 的第二次影像讀取＝Gemini 4 Neon Medium 透過 AGY 分開執行；US8168506B2 沿用 Claim79 的讀值。確認審查＝本機 Claude Code；隔離文字審查（r5）與再確認（r6）＝Codex（OpenAI，只看文字）。Codex 對 r6 的再確認：USRE46335E1 必改 0，US8168506B2 必改 1；r7 把該句逐字改為審查者建議的文字，另改兩句由主控擬定的來歷句，r7 沒有再送審查者。收尾階段修正後的整套工具沒有再做確認審查。US8168506B2 圖 2 座標軸的小字指數無法確認，公開文字未陳述其數值。

驗證：收尾管線第 1–27 步 exit 0；gate1、gate2、guard-verify、guard-apply（845／462／383／327）、gate3 postcheck 通過。未跑全測或全掃描。任務工作區證據：claim81-apply-receipt.json；claim81-post-apply-check.json。提交 a54f20e（本機；未推送）。

---

Claim80 實際進度 — 2026-12-01T08:15:32Z（提交時間）

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim80 在六筆既有公報 US6418060B1（終稿 r15）、US6448607B1（r5）、US6504763B1（r15）、US6710397B1（r15）、US7447060B2（r13）、US7697321B2（r15）各加上一筆有界的 Claim 1 review（claim-review-batch80），Claim review 數由 319 增為 325；沒有新增公報或 metadata 紀錄。

分工與限制：原頁讀取、較早的草稿與工具＝Gemini 4 Neon Medium；收尾工具＝Codex 與 Claude；文字審查＝Claude API 以及其後修訂的 Grok Bot 審查（與撰寫者同一方）；確認審查＝本機 Claude Code。2026-12-01 起該批由 Grok Bot 擔任整合主控並完成提交。多個審查者與當時的主控或撰寫者同供應商。公開文字稱「撰寫者以外的確認審查記錄於稽核檔」，但提交時稽核檔漏了這些紀錄；已於文字更正批（2026-12-02）補入，公開句未改。

驗證：收尾管線第 1–27 步 exit 0；guard-apply（claim80-apply-receipt.json，845／462／383／325）與 gate3 postcheck 通過。未跑全測或全掃描。提交 da1ecc1（本機；未推送）。

---

Claim79 實際進度 — 2026-11-26T19:42:48Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim79 在既有五筆 Crossbar 一般公報（A3 群組；來源池 crossbar-batch02-builder-payload.json）：US8088688B1（14 頁，終稿 r5）、US8187945B2（22 頁，r5）、US8198144B2（18 頁，r4）、US8258020B2（21 頁，r4）、US8315079B2（14 頁，r5）各加上一筆有界的 Claim 1 review（claim-review-batch79），Claim review 數由 314 增為 319；沒有新增公報或 metadata 紀錄。其餘 64 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US7112493B2 維持 Claim70 暫置；US10910561B1 維持排除。

來源與擱置：來源綁定依 2026-11-26 的同意沿用既有來源紀錄與 Claim42 A 組已審過的條件（判定為 evidence-complete-metadata-eligible、eligible 欄為空、有 builderInput），不新增可接受的判定值、不改 validator；R 內的准入以批次 02 的套用收據與套用後檢查為據。同批的 US8168506B2 擱置：PDF 2 印一個圖說「Fig. 1」加 (a)(b) 兩個子圖，原頁讀取記成一張圖、第二次讀取記成兩張、既有 API 讀值的圖說又是另一種寫法，沒有已放行規則處理這種拆法，不新增規則。再發證 USRE46335E1 不在本批。

讀取與比對：原頁讀取＝Gemini 4 Neon Medium（每案一次，封包只含本機 150 dpi 原頁影像，隔離檢查通過）；第二次影像讀取＝AGY gemini-4-hydrogen-high（同供應商、不同模型、分開執行，24 個資料夾屬五案）；既有 OpenAI API 讀值（claim-r4b-c1、fig-r5、brief-r5）的影像全部與本機渲染同灰階。五案請求項 1 三方逐字相同。圖頁與簡要說明：第二次讀取全部相符；API 只有 US8187945B2 圖 2A／2B 把門檻電壓標記讀成 V_on／V_off，主控檢視原頁後記錄差異、不採。US8187945B2、US8315079B2 簡要說明 FIG. 3A／3B 的下標寫法（原頁讀取 V_pth／V_eth）以只改寫法的更正紀錄改為 Vpth／Veth，原頁讀取檔不動。請求項 2 以後的編號、依附與摘要及說明書段落取自 PDF 文字層，定稿分開註明。

驗證與內容接受分開記錄：正式管線第 1–27 步全部 exit 0。第 1–4 步共跑三次（隔離審查與確認審查的修正各使稽核重產一次；前兩次產物保留在 kept-pipeline-run1、kept-pipeline-run2），另有三次單步停止後修正重跑：第 2 步（一份規格的註解含擱置案號）、第 6 步（指令單漏列產生案件限制檔的前置步驟；該工具的選取條件未涵蓋兩案帶括號的寫法，主控修正後產生）。gate1 限定測試 3／3 通過（0 失敗）、gate2 候選檢查 exit 0、guard-verify 與 guard-apply exit 0（claim79-apply-receipt.json 列 1021 個檔案項目，845／462／383／319）、gate3 postcheck 通過。未跑全測或全掃描。審查：文字審查（Claude API claude-sonnet-5-5；計入 20 輪）各案必改數：US8088688B1 2→2→1→0→0、US8187945B2 4→1→1→0→0、US8198144B2 2→0→0、US8258020B2 4→0→0、US8315079B2 6→1→0→0；每案結案輪與前一輪同位元組且必改 0。US8198144B2 的 r2 已送出但回覆未通過本機解析，不計入；US8258020B2、US8315079B2 沒有送 r2。隔離審查第 1 次（Claude API claude-opus-5-5，12 包 227 檔）必改 21、建議 148；確認審查（3 包）必改 9、建議 41。兩次的必改逐件查證皆屬實並已處置：以更正／補充紀錄（來源陳述產生器、審查者設定檔、影像同一性、未計入輪、主控修正三份）與兩支只讀補充檢查處理，稽核產生工具與核准工具再衍生，稽核檔重產兩次。確認審查之後的修正沒有再送審，只經主控檢視。148 條建議經逐條分類，其中涉及公開定稿或稽核文字的 6 條與一句「root」用語經主控裁決不改定稿、列入日後文字更正批。正式提交前讀取：controller-final-read-20261127.md，SHA-256 37a57ee172493fc6a99f1a7933e074d420ac716cb9165d512afdbb03b6322c9c；final-read-receipt.json，SHA-256 b3d62ba61e7a9bb003c7cf00f6ee239003357b74fe98b5fddcf05cd9941694b0。

分工與限制：原頁讀取、r1–r5 草稿與全部工具撰寫＝Gemini 4 Neon Medium（主控的修正逐筆記在 revision-authorship-closing 與三份 controller-fixes-supplement）；文字審查、隔離審查、確認審查＝Claude API（與整合主控同供應商；與原頁讀取者、草稿及工具撰寫者不同供應商）；裁決、頁碼確認、差異處置、全部指令執行與正式非模型提交前讀取＝Claude 整合主控（主控為定位圖頁與處置差異看過部分原頁影像，範圍記在 pages-confirmed 與 controller-page-views；這不是另一位觀察者的讀取，也不是隔離審查）。審查者與主控同供應商；原頁讀取與第二次影像讀取同為 Google。確認審查後的修正只經主控檢視。衍生來源檔 37 個的查核結果：11 個與前批紀錄完整雜湊相符、2 個只對本批執行紀錄的 12 碼前綴、21 個只有位元組數相符、3 個未驗證。來源陳述紀錄與審查者設定檔沿用舊批文字之處以更正紀錄說明、未重產。公開定稿留有已知的措辭問題（「root」未指明為先前批次的讀取者、兩案把他案紀錄稱為附圖比對紀錄、兩案英文少一個「於一實施例中」的限定語、兩處少空格），不涉事實，留待文字更正批。主控在裁決內曾寫錯數個時間與一組分類數字，已於裁決內更正。新稽核檔與地圖檔含本機絕對路徑，推送前清理。第 1–3 圖以外的圖、附屬項範圍、法律狀態、家族與實測性能未核實。本機提交；未推送、未部署、未發布。

---

Claim78 實際進度 — 2026-11-26T12:59:23Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim78 在既有一筆公報 US6396742B1（SST，來源池 sst-batch11-builder-payload.json，35 頁，終稿 r3） 加上一筆有界的 Claim 1 review（claim-review-batch78），Claim review 數由 313 增為 314；沒有新增公報或 metadata 紀錄。其餘 69 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US7112493B2 維持 Claim70 暫置；US10910561B1 維持排除。

重開：本案的原頁讀取、第二次影像讀取與根檢查是 Claim66 的既有紀錄。AGY 的請求項 1 讀值在第三要件多一個「the」，Claude root 於 2026-11-20 以 300 dpi 裁切複核原頁後維持原讀值，案件當時擱置；2026-11-24 與 US6801456B1 一起依「一次只做一案」再度擱置。本批依 2026-11-26 的指示重開，只做本案：採已放行的 API 請求項 1 分支，既有 OpenAI API 讀值與 root 逐字相符，AGY 的讀值保留為不同意見（agyDissent），不新增任何比對或放行規則。US6801456B1 另批。

讀取與比對：原頁初讀（Claude root）、第二次影像讀取（AGY gemini-4-hydrogen-high）、OpenAI API 的請求項、圖與簡要說明歷史讀值都原位沿用、以路徑與雜湊綁定，本批沒有發出任何新的讀取請求。原頁複核紀錄由既有的擱置紀錄與三方紀錄機械轉換而成，不新增事實。簡要說明欄位帶有 Claim61r 已揭露的曝光（root 當時看過一份 API 簡要說明讀值），來源陳述照曝光規則如實寫入；請求項 2–148 的編號與依附關係及 PDF 19–22 的說明書段落取自 PDF 文字層，定稿照實註明。

驗證與內容接受分開記錄：正式管線第 1–27 步全部 exit 0；其中第 6 步第一次執行在寫出任何檔之前停止（核准工具有一行讀取影像檢視紀錄時用了該紀錄沒有的鍵名），主控修正該行並加嚴檢查後重跑通過，第一次的紀錄保留在 kept-pipeline-step6-run1。gate1 限定測試 3／3 通過（0 失敗）、gate2 候選檢查 exit 0、guard-verify 與 guard-apply exit 0（claim78-apply-receipt.json 列 220 個檔案項目，845／462／383／314）、gate3 postcheck 通過（claim78-post-apply-check.json）。未跑全測或全掃描。審查：因為原頁初讀者是 Claude，本案的審查都不用 Claude：r2 文字審查（AGY gemini-4-hydrogen-high）必改 0、建議 2 不採；r3 為與 r2 同位元組的結案輪，必改 0、建議 1 不採（同一處中文措辭，留待文字更正批）。2026-11-24 的一輪 Claude API 文字審查是準備期紀錄，與初讀者同供應商，不計入審查輪次。AGY 隔離審查 19 份全數涵蓋（第 16 份第一次執行遇額度用盡而停，額度重置後以同一份提示第二次執行，失敗紀錄保留）：必改 1、建議 13，逐條查證皆屬實。必改一件是文字審查執行工具的衍生 diff 停在主控修正前的狀態，已用新檔名重新產生；六條「工具讀取但未斷言」的建議以一支只讀的補充檢查逐項驗證（13 項通過）；其餘列入下一批。確認審查必改 0、建議 1；審查者回報其中一個檔的雜湊少一個字元，該檔另送一份補涵蓋，必改 0、建議 2。處置在 agy-isolated-review/iso1-dispositions.json、iso2-dispositions.json 與主控裁決第 13 點。正式提交前讀取：controller-final-read-20261126.md，SHA-256 79b017f6b5d21d2495da84c84f752edace26858f2bff03c5b443b9bf9dbe1b31；final-read-receipt.json，SHA-256 a7c42a4ca4f7982ddc8ff9f8256eae277355c6b1837e0973cd3dbdc7b9953638。

分工與限制：原頁初讀＝Claude root；r1 草稿＝Grok Bot（xAI）；r2 修訂與全部工具撰寫＝Gemini 4 Neon Medium（主控的修正紀錄在 claim78-preparation/helper-fixes）；第二次影像讀取、文字審查、隔離審查、確認審查＝AGY gemini-4-hydrogen-high（與初讀者及主控不同供應商；與 r2 修訂者及工具撰寫者同供應商、不同模型）；裁決、全部指令執行、審查意見處置與正式非模型提交前讀取＝Claude 整合主控（與初讀者同供應商，這次讀取不是獨立審查也不是隔離審查）。審查者與 r2 修訂者、工具撰寫者同為 Google。兩輪文字審查的提示在衍生改寫時少了一個方向的檢查（影像讀值被寫成說明書文字）與頁欄定位說明，由主控的提交前讀取補查兩個方向，未另送文字審查。r2 草稿清單沒有綁審查者設定檔版本（沿用的建置工具不寫），收尾工具因此未帶入前批的對應斷言；補充檢查確認 r3 清單綁現行版且 r2、r3 同位元組。核准工具第 6 步的一行修正是在隔離審查與確認審查之後做的，只經主控檢視。中文說明書範圍有一處少介詞（「各自 504 起」），不涉事實，本批不改。新稽核檔與地圖檔含本機絕對路徑，推送前清理。第 1–3 圖以外的圖、附屬項範圍、法律狀態、家族與實測性能未核實。本機提交；未推送、未部署、未發布。

---

Claim77 實際進度 — 2026-11-26T08:46:52Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim77 在既有一筆 B1 純影像公報 US6982903B2（Nantero，來源池 index-nantero-pretriage08-independent-review.json，184 頁，終稿 r5） 加上一筆有界的 Claim 1 review（claim-review-batch77），Claim review 數由 312 增為 313；沒有新增公報或 metadata 紀錄。其餘 70 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US7112493B2 維持 Claim70 暫置；US10910561B1 維持排除。

解除擱置：本案在 Claim71 曾由主控擱置，理由是簡要說明頁（PDF 142–143）與說明書引用頁（PDF 141、144–146）沒有 PDF 文字層。那次擱置漏查了 2026-11-14 的既有裁決：缺文字層的頁可用本機 Windows OCR 副本作審查封包的對照文字，原頁讀取仍是唯一依據，且點名本案。本批依該裁決解除擱置，並把選案關卡寫成明文條件：無文字層的待讀頁只能是請求項頁、圖頁，或有 OCR 副本且有文字的簡要說明頁與說明書引用頁（OCR 收據與集合檔以雜湊釘選，逐頁檢查，失敗即停）。

讀取與比對：原頁讀取（Gemini 4 Neon Medium）、第二次影像讀取（AGY gemini-4-hydrogen-high，同供應商、不同模型、分開執行）、根檢查與 r1–r4 四輪 Claude API 文字審查都是 Claim71 的既有紀錄，原位沿用、以路徑與雜湊綁定。請求項 1 在 PDF 184（無文字層，G09 claim-r5c）；AGY 與既有 OpenAI API 的請求項 1 讀值都與原頁讀取相符，本案沒有記錄到任何圖或簡要說明的差異，主控沒有做原頁檢視。

驗證與內容接受分開記錄：正式管線第 1–27 步全部 exit 0（第 1–4 步在修正後重跑，前兩次的紀錄保留）；gate1 限定測試 3／3 通過（0 失敗）、gate2 候選檢查 exit 0、guard-verify 與 guard-apply exit 0（claim77-apply-receipt.json 列 470 個檔案項目，845／462／383／313）、gate3 postcheck 通過（claim77-post-apply-check.json）。未跑全測或全掃描。審查：r5 只改稽核檔指向與審查歷程句（與 r4 逐鍵比對，另有審查日期隨建置日變動），Claude API claude-sonnet-5-5 文字審查必改 0、建議 2 不採。隔離審查第 1 次（Claude API claude-opus-5-5，四包）必改 2／1／3／0、建議 14／16／9／7；必改 6 筆合併為 4 件，全部成立並修正：公開欄位禁用字檢查工具在執行後被就地改寫而沒有留版本紀錄、稽核角色句稱主控核對過原頁但本案並無此事、核准工具刪掉了已送封包事後掃描的釘選檢查、作者歸屬漏記主控修正；另採用一件建議（沿用前批審查紀錄的任務代號檢查補上案號條件）。確認審查（單包）必改 0、建議 13 不採。處置在 isolated-review-iso2/iso1-dispositions.json 與主控裁決第 11、12 點。正式提交前讀取：controller-final-read-20261126.md，SHA-256 9519d8f092add9c6cc3027d8c41271fe18e3ffa5019398e3b0b03dfb49bfd5d2；final-read-receipt.json，SHA-256 627b1f6bcad07031f71d8ca7c825b1d81b95c7ce4a1b62301edace9772299945。

分工與限制：原頁讀取、r1–r5 草稿與工具撰寫＝Gemini 4 Neon Medium（收尾工具衍生自 Claim71 已執行版；主控的修正紀錄在 claim77-preparation/helper-fixes）；文字審查、隔離審查、確認審查＝Claude API（與整合主控同供應商，不是獨立審查）；裁決、全部指令執行、審查意見處置與正式非模型提交前讀取＝Claude 整合主控。原頁讀取與第二次影像讀取同為 Google；三種審查都與主控同供應商；主控的提交前讀取不是獨立審查。說明書與簡要說明頁由影像讀取，OCR 副本只作對照。check-public-tokens.py 現行版是原路徑上的直接改寫，不符衍生規則，已記錄兩個版本與例外理由。fig13-r6 與 brief-r6c／briefc-r6c 的 API 影像為另一渲染尺寸，未登錄為觀察者。新稽核檔與地圖檔含本機絕對路徑，推送前清理。第 1–3 圖以外的圖、附屬項範圍、法律狀態、家族與實測性能未核實。本機提交；未推送、未部署、未發布。

---

Claim71 實際進度 — 2026-11-26T01:06:05Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim71 在既有兩筆 B1 SST 純影像公報 US6975539B2（來源池 index-batch18-sst-independent/review.json，115 頁，終稿 r5）與 US7139196B2（來源池 index-batch18-sst-independent/review.json，116 頁，終稿 r4）加上兩筆有界的 Claim 1 review（claim-review-batch71），Claim review 數由 310 增為 312；沒有新增公報或 metadata 紀錄。其餘 71 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。US6982903B2（Nantero，184 頁）依 iso1 後主控裁決（§21）改列本批擱置（claim71-preparation/held-us6982903b2-20261126.json，因簡要說明與引用說明書頁無原生 PDF 文字層）；US7112493B2 維持 Claim70 暫置；US10910561B1 維持排除。

驗證與內容接受分開記錄：正式管線第 1–27 步全部 exit 0（第 1–4 步在修正後重跑）；gate1 限定測試 3／3 通過（0 失敗）、gate2 候選檢查 exit 0、guard-verify 與 guard-apply exit 0（claim71-apply-receipt.json 列 763 個檔案項目，845／462／383／312，added: 0）、gate3 postcheck 通過（claim71-post-apply-check.json），基準為 R HEAD 35e96ca（Claim74，845／462／383／310，候選 411）。兩案皆為純影像 PDF（Claim 1 位於 US6975539B2 PDF114（封包另含 PDF115，該頁沒有請求項 1 的內容）、US7139196B2 PDF115，無內嵌文字層），走 G09 claim-r5c 路線：AGY gemini-4-hydrogen-high 與既有 OpenAI API round5 claim-r5c 抄錄皆與原頁讀取逐字相符，Claim 1 頁影像與 claim70-source 之 150 dpi 渲染逐像素輝度一致（image-identity-20261126.json）。全部 FIGS. 1–3 圖頁與簡要說明頁（US6975539B2 PDF81–82、US7139196B2 PDF81–82）由 AGY 單頁完成第二次讀取；既有 OpenAI API round6 fig13-r6 附圖與 brief-r6c／briefc-r6c 簡要說明影像皆為 1272×1639 對 1280×1650，保留於紀錄但未逐像素比對、未登錄為 API 影像觀察者（G09 提案 (A) 1／4 與 proposal (i)）。主控僅針對已記錄之圖頁差異檢視原頁（controller-page-views-20261126.md，非獨立觀察）：AGY 10 項（8 頁，controller-agy-dispositions-20261126.json）與 API 9 項（9 頁，controller-api-dispositions-20261126.json）均維持原頁讀取不變。

分工與審查：原頁讀取、r1–r5 草稿、處置與收尾工具由 Gemini 4 Neon Medium（Google）撰寫（收尾工具另有 Claude 整合主控的修正，紀錄於 claim71-preparation/helper-fixes）；第二次影像讀取由 AGY gemini-4-hydrogen-high（Google，agy.exe f3b6f4bf…；與原頁讀取者同供應商，非獨立審查）執行；r1–r5 文字審查由 Claude API claude-sonnet-5-5（Anthropic；與整合主控同供應商）執行；全部命令執行、裁決與正式非模型預提交終讀由 Claude 整合主控執行。正式預提交終讀以 record-final-read.py 綁定收據（controller-final-read-20261126.md，SHA-256 de3a566bc6bf4be9b96b98c78f5ff1ca1b7371e3a0ca8b79aae732f12b966b7f；final-read-receipt.json，SHA-256 60c657b149acdf610a175fc92f59cf945e9a0566107f29bc53e9243cecbd2b9d），明確不是獨立審查也不是隔離審查。

文字審查、隔離審查與過程紀錄：文字審查均走 Claude API；US7139196B2 的 r2 回覆因缺 evidence 鍵未通過格式檢查（request b70362b7103d4ef099eba6e2a5c5c459），未採計且未重送（列於 notCountedRounds），於 r4 以必改 0、建議 2 不採結案；US6975539B2 依 iso1 發現修訂至 r5，r5 文字審查必改 0、建議 1 不採（api-r5-dispositions.json）。過程紀錄：input-limit-3 遷移將 bounded-review.py 上限提升至 196,608 bytes（f4a7a88c…）；公開文字禁用詞檢查（check-public-tokens.py，0 hits）、已送 12 封包事後補償檢查（posthoc-check-sent-packets-20261126.json，0 hits）與零暴露掃描（exposures-scan-20261126.json）均納入紀錄。隔離審查（Claude API claude-opus-5-5）：iso1（Packet A–D，64 筆處置於 iso1-dispositions.json）；iso2 確認審查：四包（claim71-iso2a～d，含淨化後的 20 份 .spec.diff）共回報必改 18 筆（合併重複後 13 件）、建議 35 筆；必改 11 件同意並修正、1 件經查不成立（審查日期為 UTC 日期）、1 件同意但不改（已執行的輔助腳本說明過寬），建議類本批不採；C、D 兩包意見的修正只經主控自己的差異檢視，未再送審（iso2-dispositions.json）。

已知限制與排除：AGY 與 Gemini 4 Neon Medium 同供應商、Claude API 與 Claude 主控同供應商、主控原頁核對與正式預提交終讀均非獨立審查；US7139196B2 r2 未採計；fig13-r6 與 brief-r6c／briefc-r6c API 影像為另一渲染尺寸未登錄；US6982903B2 擱置於 Claim71；US10910561B1 仍排除（Claim 1 第三個材料公式字形未解，既有 metadata 不變）。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本機提交、未推送；本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim71-apply-receipt.json（SHA256 4e50ec2aa77bdcd2d6c71fc95f8a65718c80aa682b9d33465f7d42ef5cd7755f）；claim71-post-apply-check.json（SHA256 995b726b7847022a8094a8cb198fbdde05dd1d5eb7d8523bfe0ea365c442923b）；claim-review-batch71/local-test-receipt.json（SHA256 a01e0677a2023e96f8a673a28406367fa42b39d2781d497e4096a1949431a4b8）；claim-review-batch71/manifest.json（SHA256 d367dcbc36f3ec462d947678e5ffac30a592409f45e30578b7feedfc1f9fc554）；claim71-integration/candidate/apply-manifest.json（SHA256 308465770827e0e4e866519d917bc30cc8e2fb6061c81a2aa04e3aa5584e5e0c）；claim71-root-verification.json（SHA256 60ea5e30ad5dbf95f06c00c0e2bf2efb12a25dec48d131aadf576ae6c42b14d3）。

---

Claim74 實際進度 — 2026-11-25T15:25:49Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim74 在既有公報 US7465589B2（Everspin，A2，G09 claim-r4x，來源池 index-batch09-everspin-evidence/everspin-batch09-builder-payload.json）加上一筆有界的 Claim 1 review（claim-review-batch74），Claim review 數由 309 增為 310；沒有新增公報或 metadata 紀錄。其餘 73 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：正式管線第 1–27 步全部 exit 0（含派工 51 修正與確認審查後重跑之第 1–4 步及第 5–27 步），其中 gate1 限定測試 3／3 通過（0 失敗／取消／略過／todo，verification_gate.py EXECUTED）、gate2 候選檢查 exit 0、guard-verify 與 guard-apply exit 0（claim74-apply-receipt.json 寫入 184 檔，845／462／383／310，added: 0），gate3 postcheck（claim74-post-apply-check.json）passed: true（雙語 845／383／310、verifiedPublications 383、legacy 462、184 檔驗證通過、7 項有界產物無多餘變更），基準為 R HEAD 26c3405（位於 Claim76 aed0aa52 之上，845／462／383／309，候選 411）。本案走 API Claim 1 分支（AGY 內容過濾失敗變體；Claim 1 跨 PDF10–11，全案 11 頁）：AGY Claim 1 抄錄被內容過濾擋下（status partial，未取得抄錄、未重試，保留 failed-run-us7465589b2-20261125.json），改由既有 OpenAI API claim-r4x 讀值擔任第二觀察者（PDF10–11 影像與本機 150 dpi 渲染輝度一致），經空白正規化後與原頁讀取逐字相符（root-api-claim1-US7465589B2-20261125.json）。附圖與簡要說明頁由 AGY gemini-4-hydrogen-high（p1–p4）與 OpenAI API 附圖觀測比對；主控看過 PDF5、PDF6 原頁（150 dpi）後記錄並裁決（controller-figure-dispositions-20261125.json），原頁讀取未改：FIG. 2 角度符號在印刷尺寸下無法判定是否為 theta（原頁記未命名角度符號、另一讀值寫 theta，公開文字不寫符號名稱），FIG. 3 的 M（上有橫線）下標 00／01／10／11 與 R00–R11 為同樣八個標號但寫法與清單位置不同；PDF8 簡要說明續頁適用 A2 N/E 句（proposal (i)），該頁 API 影像為另一渲染尺寸、未比對。

分工與審查：原頁讀取由 Claude API claude-opus-5-5（Anthropic，Grok Bot 期間送出，request 0f32052c；非 Claude root）完成；草稿、處置與工具由 Gemini 4 Neon Medium（Google）撰寫；全部正式執行、裁決與正式最終讀取由 Claude 整合主控執行。正式最終讀取由主控不呼叫模型完成（finalization/final-read-us7465589b2-20261125-formal.md，SHA-256 4c168c8557bedfd8781195850869855902b96e7caa4b6c63d75b733a01be4a73），結果不需修改；因原頁讀取為同供應商 Claude API，該讀取不是獨立審查也不是隔離審查。第二次讀取、文字審查、隔離審查與確認審查由 AGY gemini-4-hydrogen-high（Google）執行：相對於原頁讀取者與主控為不同供應商，相對於草稿與工具撰寫者為同供應商（依 Host Q6，Claude 不審查本案）。

文字審查、隔離審查、確認審查與過程紀錄：文字審查兩輪（r1 與封存 review-providers.json v1 後相同 draft-r1.json 位元組 8caca62a… 之 r2，agy.exe eaec8e3f…）皆必改 0，建議 2＋4 筆皆不採（記於 agy-r1-dispositions.json、agy-r2-dispositions.json、r2-optional-rejections.json）。過程問題：Gemini 一度直接新寫收尾工具（未依規定衍生），管線第 1 步失敗後改由 Claim70 已執行版本衍生（新寫版保留不用）；agy.exe 於 2026-11-25 22:14 自動更新，主控核對簽章後重釘為 f3b6f4bf…（agy-exe-repin-20261125.json），第二次讀取與文字審查在前一版（eaec8e3f…），隔離審查與確認審查在新版（f3b6f4bf…）；主控手改四處（r1 封包本機識別檢查、隔離封包金鑰誤報片語、隔離 runner 改讀原始位元組、第 1 步 provenance 產生器綁定改比位元組數與 SHA-256，各有 kept 副本），均在隔離審查或確認審查差異範圍內或於紀錄註明。隔離審查（20 份，p01–p20，涵蓋 105 檔）全部 returned 且涵蓋完整，合計必改 10／建議 34（共 44 筆，findings-all-20261125-20parts.json）；處置（dispositions-20261125.md）為屬實要改 18（必改 5／建議 13）、改法不同 3（必改 3）、不屬實附證據 1（必改 1）、交主控裁決 1（必改 1，主控裁決採方案 A）、不採 21（建議 21），必改 10 筆處置含雜湊檢查由 8 碼改回 64 碼、處置檔改回逐一指名、保留舊 provenance（ee37dd46…）並另出規則欄更正附錄（provenance-statements-v4-20261125-rules-corrected.json，66e77249…）。確認審查一次兩份（p01、p02，15 份機械差異含主控產生器綁定修正），p01 必改 0／建議 2、p02 必改 0／建議 0，涵蓋完整（13／13、5／5）；2 筆建議（CONF-OPT-01、CONF-OPT-02）不阻擋、未處理。

已知限制與排除：正式最終讀取不是獨立審查；公開 reviewer 欄位末句含內部用語「Per Host ruling Q6…」，留待日後措辭處理；簡要說明續頁（PDF8）API 影像為另一渲染尺寸、未比對；確認審查 2 筆建議未處理。US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本機提交、未推送；本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim74-apply-receipt.json（SHA256 8bb5b825baa5dde79b6235c7517b9f1d023b90f6696fd833f19a2c74cddeffcf）；claim74-post-apply-check.json（SHA256 2a09f36a8d18de0613959eb601b80624006e101f06de6b6023fa2d4b0d728006）；claim-review-batch74/local-test-receipt.json（SHA256 ca3d81e2a9e82da5edeec4872380424170c49021d69177346bbbfc6c41dd8ead）；claim-review-batch74/manifest.json（SHA256 3df37f378c4a561fd528bb381cb03ddd26b9d7d7394a8788818b4bc33c57a6d6）；claim74-integration/candidate/apply-manifest.json（SHA256 7bcccdf752abacf233f6862476e8a4636c95d5227f7b9e4671fc30fef466286c）；claim74-root-verification.json（SHA256 41dbc0b7f806202b80e11b65f73bea39d01246d08d705142b3dbe741d190c20b）。

---

Claim76 實際進度 — 2026-11-24T06:47:29Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim76 在既有公報 US6847087B2（eMemory，G01，來源池 index-batch08-ememory-evidence/ememory-batch08-builder-payload.v2.json）加上一筆有界的 Claim 1 review（claim-review-batch76），Claim review 數由 308 增為 309；沒有新增公報或 metadata 紀錄。其餘 74 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：正式管線 27 步（第 1 步、第 4–27 步，第 2–3 步由 derive-formal-tools.py 取代）全部 exit 0，三個限定測試在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo），候選檢查與 guard-apply 寫入後之 postcheck（雙語 845／383／309、legacy 462、233 檔收據與七項有界產物無多餘變更）皆通過，基準為 Claim72 檢查點 b3827d2（845／462／383／308，候選 411）。本案原於 Claim63 在原頁讀取後因簡要說明 API 條目合併而擱置，依 Host Q15／Q17(b)／Q18／Q19(a)／Q21(a) 以 G01 r3 選案工具與固定頁框原頁複核句重開單案。本案走三方 Claim 1 分支（Claim 1 在 PDF31，全案 32 頁、21 項請求項）：AGY 第二次讀取與原頁讀取逐字元相符，既有 OpenAI round-4 歷史讀值亦逐字相符。圖像：既有 OpenAI 附圖影像 5 張進入（round-4 PDF2–5、round-5 PDF6）；PDF27（round-6 簡要說明影像，1272×1639 對 1280×1650）為同一 PDF 頁之另一渲染尺寸，未逐像素比對、不主張、不計入，依 Host Q24 保留不進入，該頁影像觀察者為原頁讀取者與 AGY（p6）。影像同一性之正式狀態維持 held, not asserted，稽核檔引用暫定的 Q23 紀錄。附圖與簡要說明分歧（AGY 6 頁：PDF2、3、4、5、6、27；API 3 頁：PDF4、6、27）皆附原頁複核紀錄，原頁讀取未改。原範圍其餘四案未納入且原紀錄保留不動：US5386158A 與 US6861315B1 依 Host Q10(a) 擱置，US6801456B1 與 US6396742B1 依 Host Q17(b) 擱置。

分工與審查：原頁讀取與 r1／r2 草稿由 Claude root 於 Claim63 期間完成；Claim76 的工具與暫定管線由 Grok Bot（xAI 路徑）實作並執行；修正、補審分份、處置草案、r3 草稿衍生與正式重跑工具由 Gemini 4 Neon Medium（Google）撰寫；全部正式執行、裁決、正式最終讀取與確認審查差異審閱由 Claude 整合主控執行。正式最終讀取由 Claude 整合主控不呼叫模型自行核對 r3 最終位元組與 Claim 1 逐字稿（SHA-256 c33d5ef0…），取代暫定 Q22 自我通讀；因 Claude 是本案原頁讀取者，該讀取不是獨立審查也不是隔離審查。第二次影像讀取、文字審查（r3 結案必改 0／建議 2，2 筆建議不採）、隔離審查與確認審查由 AGY gemini-4-hydrogen-high（Google）執行：相對於 Claude 原頁讀取者為不同供應商，相對於 Gemini 4 Neon Medium 撰寫的修正與正式重跑工具為同供應商。

隔離審查與確認審查：當天 agy.exe 自動更新兩次，主控核對簽章後兩度重新釘選（ea9863c6…、eaec8e3f…），part a 在 ea9863c6… 執行，其餘各份在 eaec8e3f… 執行。第一輪中 part a（23／23 檔，131,240 位元組）完整（必改 0／建議 5），b1（17／45，4／1）、b2（29／38，0／3）、c1（16／18，0／1）、c2（28／57，3／2）四份提示遭 AGY 截斷，part d 因 runner 偵測 update_steps 中止且該次結果不採用；未審檔案與 part d 全數補審（round2 共 13 份：r2-01–r2-12 必改 17／建議 29；r2-13 單檔 120,045 位元組放寬上限至 125,000 位元組後送審，0／2，涵蓋 1／1），全部 returned 且雜湊相符。合計 18 份有效結果，必改 24、建議 43。處置結果：必改 A 類 4 筆與 6 筆建議採納並以新衍生檔修正；B 類 15 筆中 10 筆屬擱置案（US6801456B1、US6396742B1）檔案未處理、留待該案重開，5 筆屬暫定管線產物由正式重跑步驟 6–17 取代；C 類 4 筆附證據不採；D 類 1 筆（R2-06-F2，auditRef 指向 batch63）裁決保留 Claim63 r1／r2 草稿不動，升 r3 草稿僅改 auditRef 指向 claim-review-batch76-audit.json#US6847087B2 並完成 AGY 文字結案審查（必改 0／建議 2）。確認審查一次、因首次建包 191,928 位元組超過 120,000 上限而分兩份（confirm-1a 6／6 檔，必改 0／建議 2；confirm-1b 18／18 檔，必改 1／建議 1，其中 1 筆雜湊未綁上）：唯一必改（C1B-001，formal/diffs/run-pipeline-formal.sh.diff 為手寫摘要而非真正差異）由主控以 diff 機械產生真正差異並逐行審閱（不是第二次 AGY 審查），3 筆建議（C1A-OPT-1、C1A-OPT-2、C1B-002）列入下次修正清單。另行發現已提交之 Claim72（b3827d2）中 US7116088B2 的 auditRef 指向不含該案紀錄的 claim-review-batch69-audit.json（出現在 5 個檔案），本提交不更正、另案處理。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim76-apply-receipt.json（SHA256 17a70434ed2133bc5054ed0444b758ce36fef412e63cde93a99d6e74f5f8a375）；claim76-post-apply-check.json（SHA256 496acaf630335dc44534ce239e17ef7bd4f1720fd1b517fbd189df4a204b17e4）；claim76-preparation/formal/batch76/local-test-receipt.json（SHA256 8705e2d5bc6a273d8f6f78857f7dec455946b5b07918ddf8041a6ff0b803cf5e）；claim76-preparation/formal/batch76/manifest.json（SHA256 09aecc990d4d8bb79ab662d2d129f94df5e22a21c10bfb6955e99b263cc1e106）；claim76-preparation/formal/integration/candidate/apply-manifest.json（SHA256 be5168698be9cf808b55e1352d62517558917dab1ff6c582910859d2a51881bd）；claim76-root-verification.json（SHA256 83c6d4cdb7a36bc033fc5d5cb94b0dc79df06e356a747a24b62ac8e4ca235253）。

---

Claim72 實際進度 — 2026-11-23T16:02:04Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim72 在既有公報 US7116088B2（SST）加上一筆有界的 Claim 1 review（claim-review-batch72），Claim review 數由 307 增為 308；沒有新增公報或 metadata 紀錄。其餘 75 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：管線 27 步（第 6–17 步於隔離審查修正後重跑）exit 0，三個限定測試在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo），候選檢查與 guard-apply 寫入後之 postcheck（雙語 845／383／308、legacy 462、213 檔收據與七項有界產物無多餘變更）皆通過，基準為 Claim70 檢查點 eb5f016（845／462／383／307）。放寬規則：US7116088B2 於 Claim69 因三方紀錄 claim2StartAgrees 為 False 而擱置（既有 OpenAI API 請求項 2 讀值於行末斷字處與原頁讀取不同）。依 專案擁有者 核准之放寬提案（「8 件提案全部照建議」）與 Host 的 Q1 裁決 (A)：只在行末斷字處恰一處連字號與空格之差、positionsAgree 為 True 且 AGY 起始讀值非空時放行，附字元級對照（root index 105，行末斷字於 110）；Q1 依據的四份檔案以雜湊釘選；請求項 1 不放寬，原頁讀取未改。本案走三方 Claim 1 分支（Claim 1 在 PDF21）：AGY 第二次讀取與原頁讀取逐字元相符；既有 OpenAI round-4 歷史讀值於請求項 2 行末斷字處差一處（如放寬規則）。圖像：既有 OpenAI round-5 附圖影像進入 PDF2、3、4，簡要說明影像進入 PDF13；PDF14 簡要說明影像依既有規則保留不進入。附圖分歧（AGY 於 PDF2、PDF3，既有 API 於 PDF2–4）依 Claim69 原頁檢視紀錄記錄，原頁讀取未改。零曝光。本批未納入（紀錄全數保留，不放寬其他關卡）：US7161218B2 與 US8513636B2 不在本批；US7112493B2、US7465589B2、US6982903B2、US6975539B2、US7139196B2 仍待後續批次。

分工與審查：原頁隔離讀取與 r1–r2 草稿由 Gemini 4 Neon Medium（Google）於 Claim69 撰寫；第二次影像讀取與 r1、r2 文字審查由 AGY gemini-4-hydrogen-high（Google，對 Neon 產出屬同供應商、不同模型、分開執行）完成，r2 必改 0 結案；Claim69 的原頁檢視與附圖分歧紀錄由 Claude 整合主控執行。Claim72 由 Grok Bot 執行者（xAI 路徑）代理主控：Q1 字元級對照與原頁讀取最終核對紀錄、以已執行之 Claim69／Claim70 工具計數替換衍生的根核准與管線工具、隔離審查封包，以及第 1、5–27 步、寫入與本機提交。

隔離審查由 Claude API（claude-opus-5-5）執行一輪與一次重審：第一份請求因封包含本機路徑字樣，於送出前被審查工具在本機拒絕（未送出），改以只替換路徑字樣的編碼副本重送；第一輪必改 3 項（verify-apply 基準 manifest 雜湊仍為 Claim68 值、assemble-finalization 一處程式索引被數字替換規則誤改、根核准對請求項 2 差異的描述不精確）、建議 7 項；三項必改皆修正（manifest 改釘 Claim70 實檔雜湊並掃描其他釘選、索引還原並掃描其他數字替換、描述改依字元級紀錄重寫），建議採用 O1、O2、O4、O5、O7 與 O6 一部分，O3 未採。修正後舊的第 6–17 步輸出移入 superseded-pipeline-v1-20261123（未刪除，含移動收據）並重跑；重審必改 0、建議 6 項，均不採並列入後續修正清單。現有審查路徑未送出 thinking 參數（工具未改）。隔離審查者與 Claim69 主控（Claude）同供應商（Anthropic）。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim72-apply-receipt.json（SHA256 34eeab1e3195bda710468a63152bc5ac40251823359412a726a6ff34df92855d）；claim72-post-apply-check.json（SHA256 00495dce5ea6ae24d9daa58a5453ee81718c775a141c2747b33ec611110c115d）；claim-review-batch72/local-test-receipt.json（SHA256 5b190a816ed05696b6b4febf6153ff07836654a1e3b59867ad8362cf2d714fc6）；claim-review-batch72/manifest.json（SHA256 ddf0da7e332111d1f7430aae449af3568a8394ecaa21b4238c33c22d29fd097b）；claim72-integration/candidate/apply-manifest.json（SHA256 5300120e183f208e94395d2763ef8ac411189404b322ab538a730abf486ddb70）；claim72-root-verification.json。

---

Claim70 實際進度 — 2026-11-23T14:51:23Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim70 在既有公報 US9293182B2（Everspin，A2，來源池 index-batch09-everspin-evidence/everspin-batch09-builder-payload.json）與 US9484068B2（Kilopass，A1，來源池 index-batch12-kilopass-review/kilopass-batch12-builder-payload.json）各加上一筆有界的 Claim 1 review，Claim review 數由 305 增為 307；沒有新增公報或 metadata 紀錄。其餘 76 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：管線 27 步（第 1、5–17 步於隔離審查修正後重跑）exit 0，三個限定測試在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo），候選檢查與 guard-apply 寫入後之 postcheck（雙語 845／383／307、legacy 462、397 檔收據與七項有界產物無多餘變更）皆通過，基準為 Claim69 檢查點 b13b71d（845／462／383／305）。兩案走三方 Claim 1 分支（Claim 1 在 US9293182B2 PDF8、US9484068B2 PDF42）：AGY 第二次讀取與原頁讀取逐字元相符，既有 OpenAI round-4 歷史讀值與原頁讀取逐詞相符（G09 規則）。圖像：既有 OpenAI round-5 附圖與 round-6 簡要說明影像進入 US9293182B2 PDF3、PDF5 與 US9484068B2 PDF2、3、4、31；US9293182B2 PDF6 與 US9484068B2 PDF32 之 briefc-r6b 簡要說明影像為另一渲染尺寸，依規則 (i) 保留不進入。附圖分歧僅一處：既有 API 對 US9293182B2 PDF3 FIG. 3 漏讀刻度，主控看原頁後記錄，原頁讀取未改。兩案零曝光。本批擱置與延後（紀錄全數保留，不放寬現行關卡）：US7112493B2 於選案時擱置（與 US7116088B2 同類：既有 API 請求項 2 讀值於行末斷字處與原頁不同）；US7465589B2 於原頁讀取時被平台內容過濾擋下而擱置（未重試、未繞過）；US6982903B2、US6975539B2、US7139196B2 延到 Claim71（附圖既有影像為另一尺寸、請求項頁無文字層）。

分工與審查：原頁隔離讀取與 r1–r2 草稿由 Gemini 4 Neon Medium（Google）撰寫；第二次影像讀取（10 次）與 r1 文字審查由 AGY gemini-4-hydrogen-high（Google，對 Neon 產出屬同供應商、不同模型、分開執行）完成；r2 處置由 Gemini 4 Argon Medium、r3 修訂由 Codex gpt-6-astra 撰寫；r2 與 r3 文字審查由 Claude API（claude-sonnet-5-5）執行（r2 三次，其中 US9484068B2 第一次於輸出上限截斷、不算審查、紀錄保留，第二次為該案 r2 審查；r3 兩次，兩案必改 0 結案，r3 建議 8 項依主控裁決不採）。至 2026-11-23 20:36 交接前，裁決、差異審閱與指令由 Claude 整合主控執行（七處主控手改留 kept 副本）；交接後由 Grok Bot 執行者（xAI 路徑）代理主控：收尾工具的選案輔助修正（fix1–fix3）、write-specs.py、收尾衍生規格與管線、隔離審查封包，以及第 1、5–27 步、寫入與本機提交。收尾工具另有 Codex gpt-6-astra 撰寫的選案合併規格與衍生器。

隔離審查由 Claude API（claude-opus-5-5）執行兩輪、各三包：第一輪必改 6 項（選案基準綁定 1、根核准規格輔助工具 1、主控手改紀錄 4）、建議 10 項；選案基準綁定改為 fix3（四份 Claim69 紀錄載入時雜湊釘選，並以 b13b71d 的 git 物件與 verify_claim_commit 計數獨立核對）、輔助工具改為來源雜湊釘選與不覆寫寫入、C 包說明更正；已執行且已雜湊釘選之歷史檢查器 check-api-review-record.py 的兩項必改（刪除既有檢查紀錄、啟動綁定只比路徑）依 Host 2026-11-23 22:31 裁決不改：Claim70 自身檢查紀錄未被刪除，改動只會使 final-config.json 與各案稽核 checkerAtReview 已釘選的雜湊失效並需重做 write-final-config 與重跑第 1–17 步，修正移到 Claim71 的衍生工具。修正後舊的第 1、5–17 步輸出移入 superseded-pre-review1-20261123（未刪除）並重跑；第二輪（重審）必改 0、建議 13 項，均不採並列入 Claim71 修正清單。隔離審查者與 Claude 整合主控同供應商（Anthropic）。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim70-apply-receipt.json（SHA256 b7c3b74a37033ea5c995a4d143f2501a685a8b9a4e5f4f6f009bfea110328b90）；claim70-post-apply-check.json（SHA256 6db21ad447b90d67a81b2e0a46d97fcbcdb6f8d53e2dc55352b2d6240c506ef2）；claim-review-batch70/local-test-receipt.json（SHA256 c54050d68455f5d1c488bc2e139dde4823ccda47f21116e9db2153dd9344298a）；claim-review-batch70/manifest.json（SHA256 f49bff755eb81cf04a3a5f17e88dad57f5cb39fa8384ae81e8a2debef68621d4）；claim70-integration/candidate/apply-manifest.json（SHA256 b7b6f1aff226086fdc6c7a9ec2f2365c1130dfd0b3ca95afcb5c2635d0530ecb）；claim70-root-verification.json。

---

Claim69 實際進度 — 2026-11-21T21:44:45Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim69 在既有公報 US6885600B2、US6992937B2、US7158431B2（SST，G13、B1，來源池 index-batch18-sst-independent/review.json）各加上一筆有界的 Claim 1 review，Claim review 數由 302 增為 305；沒有新增公報或 metadata 紀錄。其餘 78 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：管線 27 步全部 exit 0，三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo），候選檢查與 guard-apply 寫入後之 postcheck（雙語 845／383／305、legacy 462、590 檔收據與七項有界產物核對）皆通過，基準為 Claim68 檢查點 9f252c2（845／462／383／302）。本批三案走 AGY 三方 Claim 1 分支：AGY gemini-4-hydrogen-high 分開執行的第二次讀取（同供應商、不同模型，非跨供應商）與既有 OpenAI round-4 歷史讀值於三案皆與原頁讀取逐字相符。圖像觀察：12 張既有 OpenAI 附圖與簡要說明影像（附圖 11 張：US6885600B2 PDF2–6、US6992937B2 PDF2–5、US7158431B2 PDF2–3；加 US7158431B2 PDF14 round-5 簡要說明 1 張）與 150 dpi 渲染圖逐點同灰階並進入；US6885600B2 PDF14 與 US6992937B2 PDF31 之 round-6 簡要說明影像（2 頁）為另一渲染尺寸（1272×1639 對 1280×1650），依已放行規則 (i) 保留不進入，限制句寫明該頁影像由 Gemini 4 Neon Medium 原頁讀取與 AGY gemini-4-hydrogen-high 分開讀取。三案附圖分歧為 AGY 5 頁（US6885600B2 PDF3、5；US6992937B2 PDF3、4、5）與 API 7 頁（US6885600B2 PDF3、5、6；US6992937B2 PDF2、3、4、5），US7158431B2 零分歧；均經主控檢視原頁或紀錄確認並記錄，原頁讀取未改，無法判定字串（O／0、括號形狀等）雙讀並記且不引入公開文字。主控曾誤報 Gemini 原頁讀取漏列三處標號（DAT0、分列 FS／CKT、VP0），核對原紀錄後已更正為原本即有列記、屬寫法或分法不同。三案零曝光；US7158431B2 依裁決補充 3 記錄先前其他讀取者接觸（priorOtherReaderMentions：Claude 一方於 Claim46 曾使用同含本案讀值之共用 API 檔，本批原頁讀取者未接觸）。本批另有兩案改列擱置並記入缺口表（不放寬關卡）：US7161218B2 於第一階段隔離讀取後擱置（全案僅單一請求項、無 Claim 2；另附 Fig. 32B 更正證明書，不涉 Claim 1 與第 1–3 圖；補充 2）；US7116088B2 因既有 OpenAI round-4 API 讀值把請求項 2 行末連字號「low volt-」換行「age」讀成「low-voltage」致三方比對 claim2StartAgrees 為 false（主控看頁確認原頁讀取「low voltage」正確、Claim 1 本文一致），該欄於產生三方比對時即為 false、主控至四案文字審查結案後於收尾關卡始擱置（補充 8），不改讀值、不丟棄 API 讀值，既有讀取、草稿與審查紀錄全數保留；US8513636B2 仍擱置。

分工與審查：原頁隔離讀取（第一階段五案皆通過隔離與 tool log 核對）、全部草稿（r1–r3）、處置與衍生腳本由 Gemini 4 Neon Medium（Google，只讀寫檔案、不執行指令）撰寫；所有指令、裁決、差異審閱與分歧原頁檢視由 Claude 整合主控執行。第二次影像讀取（現行三案實際收據 17 次：Claim 1 3 次＋附圖／簡要說明 14 次；原四案佇列合計 23 次，皆使用驗證釘選之 agy.exe 34352ef1）與文字審查由 AGY gemini-4-hydrogen-high（Google，對 Gemini 4 Neon Medium 產出屬同供應商、不同模型、分開執行，非跨供應商）完成，一次一案：送審四案，現行三案實際收據 8 次、含 US7116088B2 合計 10 次；US6885600B2 於 r2 定稿，US6992937B2 與 US7158431B2 於 r3 定稿（r3 共 5 項 Optional 依主控裁決皆不採納）。US6992937B2 r1 第一次遇 AGY 個人額度錯誤且無模型輸出，額度重置後以同封包不改提示重送一次（補充 5）；十筆文字審查之逐筆紀錄檢查於收尾時補跑，全部通過（補充 9）。主控手改四處腳本（皆在隔離審查範圍內）：prelaunch-check-agy.py 僅計非註解程式碼行、r2_edits_data.py 5 筆錨點去多餘結尾引號（補充 6）、derive-write-specs.py 殘留規則式排除數字相連的 293（補充 9）、derive-root-approval.py 兩行規則來源／出處註解加入排除（補充 9 之二）；另於審查後重跑第 2–4 步時搬移舊 spec diff 後從第 3 步重跑，未改腳本（補充 10）。OpenAI 與 Claude API 停用。

隔離審查為 AGY gemini-4-hydrogen-high（同供應商 Google Gemini，非跨供應商；Codex 無額度），分 14 包（1a–1n）各一輪，皆為兩回合常設形式（14 份形式檢查皆通過）。必改 2 項皆屬實已修（1a R1 check-number-words.py STALE_COUNT_RE 巢狀條件、1b R1 assemble-finalization.py aggregate['scope'] 不實描述改為如實同供應商揭露）；建議 19 項皆屬實，採納修正 4 項（1a O1、1a O2、1b O1、1c O1），其餘 15 項因屬已執行或已雜湊釘選腳本不原地修改，列入下次修正清單。41 列獨立性字樣落點已逐列追查（1 列修正、1 列進 R 既有介面鍵名 independentAudit 保留並加註、11 列歷史／出處不改、28 列本機／已如實揭露／死分支保留）。隔離審查後的 4 支腳本改動與管線重跑只經主控審閱差異摘要，沒有第二輪隔離審查。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim69-apply-receipt.json（SHA256 82681a6671e3301b6a1c8db2369221e708daf40ac3b6e583f66bf8f47ab33fa4）；claim69-post-apply-check.json（SHA256 4e412ffac6558ecd61e198b48b78d4900e252bc50b3240feeb9c7f2e6699d2ad）；claim-review-batch69/local-test-receipt.json（SHA256 9e9aaefe0fb64297b14ab4f8624b67ea09062aa879cf1bf474818deadac24910）；claim-review-batch69/manifest.json（SHA256 89485585bdbbb42a4c9cf826f615390c68c0057a793a1f8d4bd0246bd041e60b）；claim69-integration/candidate/apply-manifest.json（SHA256 bc5c6744999e029fce40add32bb88b29f6703111762228e64c47bce9619a9f12）；claim69-root-verification.json。

---

Claim68 實際進度 — 2026-11-21T11:09:43.505Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim68 在既有公報 US8391049B2、US8399307B2、US8450209B2、US8519485B2（Crossbar，A2）與 US9230813B2（Kilopass，A1）各加上一筆有界的 Claim 1 review，Claim review 數由 297 增為 302；沒有新增公報或 metadata 紀錄。其餘 81 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批五案為 A2 與 A1 混批（四案 Crossbar A2：recordedEligible 為 null、recordedDecision 為 evidence-complete-metadata-eligible、有 builderInput；一案 Kilopass A1 US9230813B2），基準為 Claim67 檢查點 3d06515（845／462／383／297）。五案都走 AGY 三方 Claim 1 分支：五案 AGY 讀值皆與 root 逐字相符；OpenAI round-4 讀值四案 Crossbar 逐字相符，US9230813B2 漏了「no」（將印刷「defined by a width no more than F;」讀為「a width more than F」），root 依原頁維持印刷原文。圖像觀察者：18 張 OpenAI 圖頁與簡要說明影像（含四案 Crossbar 的 round-5 圖頁與簡要說明、US9230813B2 的 round-5 圖頁與 round-6 PDF25 簡要說明）與 root 渲染圖逐點同灰階並進入；US9230813B2 PDF26 的 round-6 簡要說明影像為另一渲染尺寸（1272×1639 對 1280×1650），依已放行規則 (i) 保留不進入，限制句寫明該頁影像觀察者為 root 與 AGY。AGY 圖頁無差異；API 圖頁差異 1 處（US9230813B2 PDF2 FIG. 1 的三個小標號，API 讀「p-」、root 讀「P-」），root 以 600 dpi 複核確認依印刷尺寸無法判定大小寫、root 讀值未改並雙讀並記。US9230813B2 簡要說明有已聲明的曝光（root 看過 API 讀值 fb2d0976… 後寫紀錄；獨立觀察者為事後啟動的 AGY，曝光限制句原樣納入案件限制）。本批另有 US8513636B2 在選案時擱置（來源池 decision 為 evidence-complete-metadata-eligible-with-correction-disclosure，不在現行來源契約接受清單）。

本批放行或改動的規則（2026-11-21）：逗號列舉 regex（comma-list）、共用封包三項（讀取 pages、共有字串扣除、成員清單規則）、AGY 執行數常設斷言、(ii) 多標籤條目窄化略過、rule 7 宣告檔依據、兩個 agy.exe 釘選值（91bd7720 與 34352ef1）、G11 已審未用（六案走一般路徑）。分工：所有 root 讀取與 r1 草稿由 Claude root 撰寫；r2、r3 的修訂與處置，以及後段衍生腳本由 Gemini 4 Neon Medium（Antigravity 執行者）撰寫；所有指令由 Claude 整合主控執行。文字審查為 AGY gemini-4-hydrogen-high，一次一案：四案 Crossbar 於 r2 定稿，US9230813B2 於 r3 定稿（r1 屬跨供應商審查；r2、r3 與後段腳本屬同供應商 Google Gemini 審查，沒有跨供應商審查）。主控看原頁確認三筆 root 增補（US8391049B2 標號 114、US8519485B2 標號 314、US9230813B2 請求項 15／22 的寬度子句），均為 AGY 審查指出後確認，原 root-facts 未重寫。

隔離審查為 AGY gemini-4-hydrogen-high（Codex 無額度），分三包（1a／1b／1c）各一輪，皆為兩回合常設形式（三份形式檢查均通過）。Required 3 項經查證：2 項為審查說明有誤（1a R1、1b R1），1 項不屬實（1c R1，因清冊截斷誤將歷史句當成本批語句），受審檔案未修改（post-review diffs 0）；Optional 5 項皆屬實（已執行腳本 docstring 殘留、build-drafts manifest 固定欄位、addendum 定稿前字樣），不改已執行腳本，列入下次修正清單。對 Gemini 撰寫的 r2／r3 與後段腳本部分，隔離審查屬同供應商（Google Gemini），沒有跨供應商審查。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim68-apply-receipt.json（SHA256 9ed8d75c6e456ed2f89467482223a580cc747497675beb2f68e69015deea3639）；claim68-post-apply-check.json（SHA256 a9264686c91327572fe8b2f0cc7ef1d286e16a864be34cec4b6e868d45534daf）；claim-review-batch68/local-test-receipt.json（SHA256 579c2095312a2add77e18694041e49ac21db6c09cefb138cbab34a8f791e6786）；claim-review-batch68/manifest.json（SHA256 6c4b0cc2ed374edf39b44d82f22d8c324adfc7ee682b3b1aa4caa65c5fcfefb7）；claim68-integration/candidate/apply-manifest.json（SHA256 5be85c3ffe09cdd29b810fdd5d139348b093da35d0cf55e2ee5f4bf955c160e7）；claim68-root-verification.json。

---

Claim67 實際進度 — 2026-11-20T16:51:05.510Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim67 在既有公報 US6956258B2（Kilopass）與 US7940595B2、US8082476B2、US8266483B2（Sidense）各加上一筆有界的 Claim 1 review，Claim review 數由 293 增為 297；沒有新增公報或 metadata 紀錄。其餘 86 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批四案是 A1（index-batch12：eligible 為 null、decision 為 eligible-metadata-only、有 builderInput），基準為 Claim66 檢查點 0c93340 加上更正批 b92d625（只改稽核 JSON，受綁資料集未變）。四案都走 AGY 三方 Claim 1 分支，AGY 與 OpenAI round-4 讀值都與 root 逐字相符；US7940595B2 Claim 1 一處行尾連字號「bit-|lines」由 root 依同一請求項兩處行內「bitlines」判讀為 bitlines（主控裁示：root 可判定，不屬 G04）。圖像觀察者：四案的 OpenAI 圖頁與 round-5 簡要說明影像都與 root 渲染圖逐點同灰階並進入；US6956258B2 PDF19 與 US7940595B2 PDF27 的 round-6 簡要說明影像是同一 PDF 頁的另一渲染尺寸，保留不進入（已放行的規則 (i)），兩案限制句寫明該頁的影像觀察者為 root 與 AGY。本批另有 US9230813B2 在選案時擱置（簡要說明「FIGS. 1-3 are prior art ...」合併條目，待 G01）。

文字審查為 AGY gemini-4-hydrogen-high（跨供應商），一次一案：US8082476B2、US8266483B2 經 r1–r3 定稿；US6956258B2（r1、r2、r5、r6）與 US7940595B2（r1–r6）以 r6 定稿：r1–r4 草稿缺規則 (i) 句（草稿片段沿用 Claim66 形式，而 Claim66 沒有這類頁），r5 補上，r6 納入 r5 採納的兩項意見；未修訂該案的輪次沒有該案草稿，整批重建的未審草稿另存。US7940595B2 的請求項印在第 23–26 欄，r3 依 r2 審查更正（root 增補紀錄，原紀錄未重寫），r3–r6 皆經完整審查。

隔離審查為 AGY gemini-4-hydrogen-high（Codex 無額度），分兩包各一輪（兩回合形式，依主控常設接受）。Required 5 項：4 項採納（選案腳本 4 處改名殘留：docstring 的範本路徑、folders 字串、前一批選案的註解、task id 註解），1 項不採納（root approval 的範本句在執行時依 BRIEF_NOT_ENTERED 改寫，實際輸出正確）；Optional 採納 1 項。另依主控要求修正前一批指稱被整字改名誤改的 5 處，並以批次名清冊與檢查（凡與 0c93340、claim66-apply-receipt、claim66-integration 同句的批次名須為 Claim66）涵蓋選案腳本、20 支目標檔、root approval 與管線。隔離審查之後的改動只有選案腳本與 root approval（4 份差異，由整合者審閱，未經第二輪隔離審查）及 4 支目標檔的選案 SHA 釘選值。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim67-apply-receipt.json（SHA256 ade2016ef9fbfdcdf1e5c82f842c2c74325757086b1249420eb08ec2a3899339）；claim67-post-apply-check.json（SHA256 c75412c4760cde85c35fc538afe974a2ed31a8709c5ed922ed4724e28424fd1b）；claim-review-batch67/local-test-receipt.json（SHA256 b761f9ce989e84b7bc635e8b152420aaf19e77e70450b9af99f2bc1abe6319ce）；claim-review-batch67/manifest.json（SHA256 9174ccfa7c0a4db5311af81706cfa92959f95c56056ab8a4ee641f1a04802528）；claim67-integration/candidate/apply-manifest.json（SHA256 4b0036e1a72668c14d749e7d8279ad3278b7473125b9ce119eae4704c08e1e3c）；claim67-root-verification.json。

---

Claim66 實際進度 — 2026-11-20T13:56:10.927Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim66 在既有公報 US6654284B2、US6740556B1（eMemory）、US8750019B2（Crossbar）與 US9336849B2（Everspin）各加上一筆有界的 Claim 1 review，Claim review 數由 289 增為 293；沒有新增公報或 metadata 紀錄。其餘 90 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批四案是缺口表 E01：先前分別在 Claim59（US6654284B2、US6740556B1）、Claim60（US8750019B2）、Claim61（US9336849B2）因比對規則不支援而擱置，2026-11-20 放行 (iii) Claim 1 上下標、(iii-b) 簡要說明上下標與 (ii) 單元素標號清單後，以原批 root 紀錄重跑（root 讀值斷言與原批逐字相同，紀錄未重寫）。四案都走 AGY 三方 Claim 1 分支：US6654284B2 與 US6740556B1 的 AGY 與 OpenAI 讀值在去除上下標標記後與 root 相符（標記以外的字元逐字比對），公開觀察者句已寫明此點；US8750019B2 的 OpenAI 讀值有一處與印刷字不同（印刷為「rovided」），root 維持印刷字；US9336849B2 兩個觀察者都逐字相符。圖像觀察者：四案的 OpenAI 圖頁與簡要說明影像都與 root 渲染圖逐點同灰階，全部進入。本批另由 root 新讀 US6396742B1，因其 AGY Claim 1 讀值多一個字，依常設分法移至下一個 API 分支批，紀錄保留。

provenance 產生器本批新增曝光雙向檢查、AGY 輸出曝光檢查與共用封包說明句（US6654284B2 簡要說明、US8750019B2 Claim 1 各有一句：共用封包含本案條目、root 先前為其他案用過、各自只比對自己的條目、是否看過本案條目沒有紀錄）。文字審查為 AGY gemini-4-hydrogen-high（跨供應商），一次一案：US6654284B2、US6740556B1 經 r1–r3 收斂；US8750019B2、US9336849B2 的 r1 審查沒有任何發現、r1 沒有修訂，因發布關卡要求先前完整審查，對相同位元組做了第二次獨立審查（r2），定稿為 r2。

隔離審查為 AGY gemini-4-hydrogen-high（Codex 無額度），封包超過 150 KB，分兩包各一輪（兩回合形式，依主控常設接受）。Required 1 項：provenance 產生器中一條 assert 寫在同一行的 # 註解之後、未執行；產生器未修改，以 root 勘誤與唯讀證明（6 筆共用封包紀錄，本案條目皆非空、無洩漏）結案，程式修正延到下次衍生；本批所有腳本的「註解中 assert」掃描只找到這一行。隔離審查之後另有 14 行更正：衍生腳本以整字替換把固定 7 個有界產物數誤改為 four／4（13 行，含兩條 ==7 斷言），另一行同時把案件數更正為 4；這些錯誤隔離審查未發現，由管線執行時的關卡攔下（fail-closed）。恢復後的值與已執行的 Claim63／Claim65 腳本相同，由整合者讀差異摘要後接受，未經第二輪隔離審查。之後衍生改用數字字清冊（逐處分類案件數、列數、固定產物數、測試數與其他，只替換案件數與列數），清冊列為之後隔離審查的固定附件。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim66-apply-receipt.json（SHA256 2d61127f71ade797c0d6513b0df4cb4061e847ca7592d05f560f7ed0038021f9）；claim66-post-apply-check.json（SHA256 e8ef4579fade6a7efc0b4c346a9138543c9a81e37392e5ecbd186f384a660038）；claim-review-batch66/local-test-receipt.json（SHA256 ba0bdef3316fe0dcefd92db081761f5c5ecfdacafb17fde3f1668face80c3a2e）；claim-review-batch66/manifest.json（SHA256 2e636a43df8af36118b6264ba0b05433a6d247df437bdf53f4a678db86a39d73）；claim66-integration/candidate/apply-manifest.json（SHA256 d0a0ec3be39ef71ebd181f116162c5852a13b830dd387302e4de46c45e3e45ce）；claim66-root-verification.json。

---

Claim65 實際進度 — 2026-11-20T06:03:37.783Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim65 在既有公報 US9230633B2、US9361964B1（Everspin）、US6566706B1（SST）與 US10964388B2（Crossbar）各加上一筆有界的 Claim 1 review，Claim review 數由 285 增為 289；沒有新增公報或 metadata 紀錄。其餘 94 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。批次號 64 未寫入 R（Claim64 結案時沒有成案）。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。測試收據的說明欄誤寫成「four-test plan … 4 pass」（衍生管線腳本把測試數當成案數替換）；實測欄位為 3 通過／共 3，root 另寫勘誤紀錄，收據本身不改。本批候選以 Claim63 提交（d875996）後的 R 為基準產生；批次腳本由已執行的 Claim58 腳本（上一個 API 分支批）以計數的逐字替換衍生，root approval 的權限文字逐字保留既有歷史並接上 Claim59–63 交付紀錄、Claim64 結案與 Claim65 句。案件依主控 2026-11-20 裁決走 API Claim 1 分支：OpenAI Claim 1 讀值（三案第 4 輪、US10964388B2 第 9 輪）是獨立的跨供應商觀察者，四案都與 root 逐字一致；US9230633B2 的 AGY Claim 1 執行失敗、沒有轉寫，未重跑；其餘三案的 AGY 讀值各有一處與 root 不同，root 回原頁重看後維持自己的讀法，AGY 轉寫原樣保留為異議。首次使用已放行的工具變更：(ii) 與 (iii-b) 合併版（(iii-b) 本批無作用）、(iv)（US10964388B2 封包第 37 頁不含 Claim 1）、(iv-b)（選案、source contract、root approval 的第四道封包頁檢查）與每案一種 API 任務家族的斷言；(i)、(iii-c) 與 Claim62 裁決本批未用。圖像觀察者：US9230633B2、US9361964B1、US6566706B1 的 OpenAI 圖頁與簡要說明影像與 root 渲染圖逐點同灰階，照常進入（17 頁）；US10964388B2 的 Claude API cv1 影像（Anthropic，與作者同供應商）為 1700×2200、root 渲染圖為 1275×1650，不逐點比對、不進觀察者，該案圖頁的觀察者是 root 與 AGY。root 紀錄在 claim60、claim61、claim61r、claim52 資料夾，來源在 claim60-source、claim61-source、claim52-source；選案改為每案綁定含有該案的 source receipt（審查前 root 自行找到並修正）。root 勘誤三份（US10964388B2 的 Claim 1 行號、US6566706B1 FIG. 2C 的 W 應為印刷的 w、Claim52 圖紀錄把印刷觀察列為不確定）都只更正紀錄說明，紀錄內容不變，列入 root approval 的 ERRATA。AGY 觀察者執行在 agy.exe 8803c289（claim52 的執行）與 397f0acb（claim60、claim61、claim61r 的執行）；文字審查與隔離審查在 91bd7720。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 285 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim65-20261120T060332Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 由 root 讀原頁後與 OpenAI 觀察者比對。圖 1–3 每頁與簡要說明頁有一次 AGY 讀圖；三案另有 OpenAI 讀圖。差異 root 都回原頁重看：US6566706B1 FIG. 2C 由 root 勘誤更正自己的 W，其餘維持自己的讀法並記錄。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。r1 四案，US6566706B1 有 3 項 Required，全部採納；r2 四案 Required 0，四案於 r2 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 AGY gemini-4-hydrogen-high 執行一輪（Codex 無額度；與作者 Claude 跨供應商；與文字審查者為同一供應商與模型，分開執行、輸入不同）。回答為兩回合，runner 的單回合檢查停下、未寫結果收據；依主控常設接受的形式由腳本檢查通過，runner 檢查不變，未重跑。Required 1 項屬實（assemble-finalization 說明文字），以 write-specs 第 3 次執行修正；可選 3 項：1 項不採（審查附件摘要截取所致）、1 項屬實但列入下次衍生修正清單（已執行腳本的註解）、1 項採納（權限文字補 Claim64 結案）。審查後修正由主控以 diff 審查通過，未再送第二輪隔離審查。

擱置：US5386158A（API 分支且圖數少於 3）、US6801456B1（root 讀印刷減號 U+2212、API 讀連字號，比對規則不改）列入缺口表；US7259410B2 依主控裁決續擱置。缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim65-apply-receipt.json（SHA256 1dd6506e5655f42e5a3b437b7c2efa6f179a0524456f83fc9b070a1f52fbb632）；claim65-post-apply-check.json（SHA256 c04e38736bf2395d85a2f8b1f655085764dd492e4303572b5f2ed005a918ab80）；claim-review-batch65/local-test-receipt.json（SHA256 05e668393a24a1969cd07f57e659470f30a5ce0315c4702da7bf56104f7385af）；claim-review-batch65/manifest.json（SHA256 7751fa3e5d26d080f49b8ca9db83477153b9b7f56488df2949278e89bd2afdba）；claim65-integration/candidate/apply-manifest.json（SHA256 37330781a51ce43ed45767703aea9ae2e6407661e503b1663bd93cfa3740926b）；claim65-root-verification.json。

---

Claim63 實際進度 — 2026-11-20T04:03:05.052Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim63 在既有公報 US6882574B2、US6885587B2、US6888190B2、US6922363B2、US6952369B2（eMemory）與 US8411485B2、US8450710B2（Crossbar）各加上一筆有界的 Claim 1 review，Claim review 數由 278 增為 285；沒有新增公報或 metadata 紀錄。其餘 98 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim62 提交（f5a2748）後的 R 為基準產生；批次腳本由已執行的 Claim62 腳本以計數的逐字替換衍生，root approval 的權限文字逐字保留既有歷史並接上 Claim63 句。案件依主控 2026-11-20 指示取自缺口表渲染尺寸類（A2 第 46–58 位，渲染尺寸第 2 批），沿用已放行的工具變更 (i)、(iii)、(iii-b)，未用 (ii)：另一渲染尺寸（1272×1639 對 root 的 1280×1650）的簡要說明頁 API 影像只列出、不進觀察者，該頁在案件限制寫一句說明；與 root 渲染圖逐點同灰階的 Crossbar 第 5 輪簡要說明影像照常進入。選案時 US7465589B2 擱置（唯一 API Claim 1 讀值為 claim-r4x，三方分支不收）；US6847087B2 在 root 紀錄後於管線第 1 步擱置（PDF 第 27 頁 FIG. 3(a) 圖說未以句點結束、接續 FIG. 3(b)，root 記兩條、API 讀一條，選案範本要求一對一配對而不支援），依 2026-11-17 選案裁決列入缺口表；root 紀錄保留，不改關卡。Claim 1 走 AGY 三方分支：七案 OpenAI 讀值與 root 逐字一致；六案 AGY 讀值逐字一致，US6888190B2 的 AGY 讀值只差換行（root 註記指名空白，公開文字寫明只在空白正規化後相符）。七案的 root 紀錄與衍生紀錄都在 claim63 資料夾，來源在 claim63-source；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。root 兩份勘誤只更正產生器或紀錄說明的文字（image-identity 紀錄中過時的擱置句、provenance 產生器說沒有擱置案留在 root 紀錄），紀錄內容不變，都列入 root approval 的 ERRATA。AGY 觀察者執行在 agy.exe 397f0acb；隔離審查在重新鎖定後的 91bd7720（1.5.13，簽章由主控核對）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 278 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim63-20261120T040259Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：七案的 Claim 1 由 root 讀原頁後與兩個觀察者比對。圖 1–3 每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（與 root 渲染圖逐點同灰階）；七案各有渲染尺寸不同的簡要說明頁，這些頁只有 root 與 AGY 兩個圖像觀察者。差異 root 都回原頁重看後維持自己的讀法（AGY 20 處、API 17 處，皆記錄）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。r1 八案（含後來擱置的 US6847087B2）共 4 項 Required（US8411485B2 3 項、US8450710B2 1 項），全部採納。r2 七案中 US6888190B2 與 US6952369B2 各 1 項 Required，採納後進 r3，r3 兩案 Required 0；其餘五案 r2 Required 0。五案於 r2、US6888190B2 與 US6952369B2 於 r3 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查原排 Codex，attempt-1 遇用量限制、沒有回覆，未重試；依 專案擁有者 2026-11-20 指示改由 AGY gemini-4-hydrogen-high 執行一輪（與作者 Claude 跨供應商；與文字審查者為同一供應商與模型，分開執行、輸入不同；不是 Codex）。該次回答 SUCCESS、無工具呼叫、reviewComplete 為 true、unreviewedFiles 為空，但為兩回合，runner 的單回合檢查停下、未寫結果收據；主控讀過事件後接受該回答（常設：只接受第二回合為 0 秒 user_input、接著一則與結構化輸出完全相同的 agent_response、再結束的形式，形式檢查腳本輸出附在處置紀錄），runner 檢查不變，未重跑。Required 1 項屬實（provenance 產生器文字，見上方勘誤，root approval 第 3 次執行只在 ERRATA 加一行）；可選 3 項皆屬實：兩項是已執行腳本的註解，不改，列入下次衍生的修正清單；一項是審查附件文字，在處置紀錄更正。審查後修正（ERRATA 一行）由主控以 diff 審查通過，未再送第二輪隔離審查。

擱置：US6847087B2 與 US7465589B2 如上；US7259410B2 依主控裁決續擱置。缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim63-apply-receipt.json（SHA256 21a7a466a2cd9cdf105be5ab549ceb3998c9bce5e23c412445017514aada5753）；claim63-post-apply-check.json（SHA256 f35bf1aac66bd90c5d1bf26105155d212016cdb2a4429f05a2d5282dc63ddac6）；claim-review-batch63/local-test-receipt.json（SHA256 3ce0ed10d2e37f70bd2dca8f9d54fc35c63c1389233cb870a760a338744ee0e1）；claim-review-batch63/manifest.json（SHA256 813191c835bfa850f62cdaacaa683a74755c80ed41dc92c524ce14fe3043f7b9）；claim63-integration/candidate/apply-manifest.json（SHA256 f61d9320b6eee08f167a9e8e0411c5f0838b4d9d54d046be56cd01f8139dc1ae）；claim63-root-verification.json。

---

Claim62 實際進度 — 2026-11-19T20:16:19.586Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim62 在既有公報 US6768678B1、US6770950B2、US6812083B2、US6822286B2、US6829166B2（eMemory）與 US6788595B2、US6839277B2（SST）各加上一筆有界的 Claim 1 review，Claim review 數由 271 增為 278；沒有新增公報或 metadata 紀錄。其餘 105 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim61 提交（150677b）後的 R 為基準產生；批次腳本由已執行的腳本（AGY 文字審查範本、AGY 三方 Claim 1 分支、Claim60 root approval）以計數的逐字替換衍生，root approval 的權限文字逐字保留既有歷史並接上 Claim62 句。案件依主控 2026-11-20 裁決取自缺口表渲染尺寸類（A2 第 38–45 位，渲染尺寸第 1 批）：各案 OpenAI 第 6 輪圖式簡單說明頁影像為 1272×1639，root 讀的渲染圖為 1280×1650。本批首次使用已放行的工具變更 (i)、(iii)、(iii-b)，未用 (ii)：(i) 這類另一渲染尺寸的簡要說明頁 API 影像只列出、不進觀察者，該頁的圖像觀察者為 root 與 AGY，每頁在案件限制寫一句說明；(iii)/(iii-b) 為共用的上／下標正規化。放行條件「既有產出逐位元不變」由 identity-proof 紀錄以變更後工具重算 Claim61 產出證明（比對前移除的時間、產生器欄位與新增欄位清單固定在證明腳本中）。主控 2026-11-20 另兩項裁決：root approval 的 AGY Claim 1 斷言採 Claim43 形式（'match'，或 root 註記指名空白時的 'match-after-whitespace-normalization'），以及 Run 3 只以整句相等豁免 (i) 句並反向核對；兩項都寫入放行補充紀錄。Claim 1 走 AGY 三方分支：五案兩個觀察者與 root 逐字一致；US6770950B2 的 OpenAI 第 4 輪讀值多一個頁面未印的 in（root 回原頁重看，AGY 讀值與 root 逐字一致，差異連同 root 註記記錄）；US6829166B2 兩個觀察者與 root 只差換行（root 註記指名空白，公開文字寫明只在空白正規化後相符）。七案的 root 紀錄與衍生紀錄都在 claim62 資料夾，來源在 claim62-source；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。agy.exe 維持鎖定的 397f0acb。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 271 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim62-20261119T201613Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：七案的 Claim 1 由 root 讀原頁後與兩個觀察者比對。圖 1–3 每頁有一次 AGY 讀圖與一次 OpenAI 第 4 輪讀圖（與 root 渲染圖逐點同灰階）；圖式簡單說明頁只有 root 與 AGY 兩個圖像觀察者（OpenAI 第 6 輪影像為另一渲染尺寸，不逐點比對、不進觀察者）。差異 root 都回原頁重看後維持自己的讀法。root 另有兩份事後紀錄：原頁補核 root-facts-addendum-20261120.json（含 root 自己紀錄中 US6770950B2 的 Claim 1 結束行與 US6812083B2 請求項 6–7 摘要兩處更正）與 root-facts-addendum-2-20261120.json（US6839277B2 第 3 圖段落第 4 欄第 59 行等頁面影像核對）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。r1 七案共 11 項 Required，全部採納。r2 七案 Required 0。r3 第 2 次執行七案（草稿自此在說明書邊界末尾加上 (i) 句）共 13 項 Required，都指 (i) 句在封包中沒有依據；不採並記理由（依據是 root 的 image-identity 與 API 圖像紀錄），r4 起封包的 SOURCE D1 列入 root 對該頁的 API 與 AGY 圖像紀錄。r4 五案 Required 0；US6788595B2 的 1 項（第 3 圖說把冗餘胞陣列 104 歸給未提到它的段落）與 US6839277B2 的 2 項（第 3 圖說漏記第 4 欄第 59 行的標號不符）採納後進 r5，r5 兩案 Required 0。r3 第 1 次執行（只含 US6822286B2）已作廢並保留。五案於 r4、US6788595B2 與 US6839277B2 於 r5 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）一輪，封包壓在 150 KB 以內，reviewComplete 為 true。Required 2 項屬實，皆為 docstring 文字：組裝腳本說明誤寫簡要說明影像也進入（改由 write-specs 第 2 次執行修正，管線第 2–3 步重跑，20 個目標中只有該腳本改變）；root approval 說明把衍生基準寫成 Claim62 檔本身（改回 Claim60 已執行版本）。可選 1 項（權限句漏列 (iii)）已修正；另 1 項（選案腳本的斷言訊息仍寫 Claim60）只是訊息，該腳本已作為管線第 1 步執行，不改，列入下次衍生的修正清單。審查後修正（70 行 diff）由主控以 diff 逐段審查通過，未再送 Codex 第二輪。

擱置：US6801456B1 在 root 紀錄後擱置（AGY Claim 1 執行遭 Gemini 內容過濾、轉錄為空，未重試、未改提示），依常設裁決移至下一個 API 分支批；已做紀錄保留。US7259410B2 依主控裁決續擱置。缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim62-apply-receipt.json（SHA256 65c193507005a3021f4ff9ec2a795c893d6339502a691cfed651fd6bac7901c8）；claim62-post-apply-check.json（SHA256 2eac0b74b45c588bd08202b3a5c3682933100c85806a9c08ecd4663cd62ccb92）；claim-review-batch62/local-test-receipt.json（SHA256 92cd6d3c117b3b38d59c0535babcd64152d38958a2dc46eb74204b1fdd0970eb）；claim-review-batch62/manifest.json（SHA256 ca3a450c63779be99683051afa47a6b3d39ac579839874f495d887ddac5465ed）；claim62-integration/candidate/apply-manifest.json（SHA256 71003a4eeaf3208e5bd554cf5548a759304143030e605e44c18b9c90c5cfc6ee）；claim62-root-verification.json。

---

Claim61 實際進度 — 2026-11-19T16:55:58.283Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim61（工作資料夾 claim61r）在既有公報 US6282145B1、US6590825B2（SST）與 US9552849B2、US9552863B1（Everspin）各加上一筆有界的 Claim 1 review，Claim review 數由 267 增為 271；沒有新增公報或 metadata 紀錄。其餘 112 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim60 提交（a5b45c9）後的 R 為基準產生；批次腳本由 Claim60 實際執行的腳本（AGY 文字審查範本、AGY 三方 Claim 1 分支）以計數的逐字替換衍生，root approval 的權限文字逐字保留既有歷史並接上 Claim61 句。案件依主控 2026-11-19 裁決取自缺口表：US6282145B1、US6590825B2 原屬「請求項封包超過 40,000 bytes」類（該上限屬 API 文字審查；AGY 文字審查封包沒有此上限，本批最大約 135 KB，未拆 claims-a/-b）；US9552849B2、US9552863B1 原屬渲染尺寸類，以現行選案篩檢重篩後逐點同灰階，照常進批。Claim 1 走 AGY 三方分支：四案 root 讀原頁的 Claim 1 與 AGY 讀值及 OpenAI 第 4 輪讀值皆逐字一致。四案的 root 紀錄與衍生紀錄都在 claim61r 資料夾，來源在 claim61-source（receipt-2）；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。agy.exe 維持 Claim60 鎖定的 397f0acb。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 267 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim61r-20261119T165552Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 由 root 讀原頁（150 dpi 渲染圖，與 API 所用灰階圖逐點同灰階）後與兩個觀察者逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（第 4、5 輪圖，第 6 輪簡要說明與 US6282145B1 第 52 頁的續讀），差異 root 都回原頁重看後維持自己的讀法。root 另有兩份事後紀錄：說明書行號勘誤（erratum-spec-lines-20261119.json，四段圖說的印刷行號）與原頁補核（root-facts-addendum-20261119.json，US6590825B2 請求項 75、US6282145B1 請求項 1–7）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。r1 四案共 16 項 Required，採納 7 項；其餘 9 項不採並記理由（說明書行號由勘誤紀錄、原頁補核由補核紀錄支持，r2 起兩份紀錄都列入審查封包）。r2 四案 Required 0。r3 第 2 次執行含 US6590825B2 與 US9552849B2（後者為了讓「依印刷原樣保留」句帶引號的印刷字樣而改寫）；US6590825B2 的 1 項 Required（第 2 圖 LDFSDAT 222 與 FBIT 224 應為閘控電晶體 210 與 212）採納後進 r4，r4 Required 0。r3 第 1 次執行已作廢並保留。US6282145B1、US9552863B1 於 r2，US9552849B2 於 r3，US6590825B2 於 r4 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）一輪，封包壓在 150 KB 以內，reviewComplete 為 false（兩個 root 複看檔因大小未送，以 SHA-256 綁定）。Required 1 項屬實：封包說明誤寫選案腳本也綁定補核紀錄；依主控裁決 (a) 以處置紀錄更正，批次檔不改，補核紀錄由 root approval 的 ERRATA 綁定。可選 3 項為註解文字，不改，列入下次衍生的修正清單。審查後管線第 10 步停止（source contract 用 claim61r 前綴組來源資料夾名，來源實在 claim61-source）：直接改該衍生腳本一行，由主控複核，未再送 Codex；修正紀錄 step10-fix-record-20261120.json 記新舊 SHA，該腳本與 derive-all 紀錄的 SHA 不再相同。

擱置：US6396742B1（簡要說明條目印 V 帶下標 R，上／下標類）與 US6768678B1（簡要說明頁 API 影像 1272×1639，渲染尺寸類）於選案時擱置；US6566706B1 於三方紀錄後擱置（AGY Claim 1 讀值與 root 不同，移至下一個 API 分支批）；US7259410B2 依主控裁決續擱置。已做紀錄保留。缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim61r-apply-receipt.json（SHA256 3802988cadcff4933ca8e4700f8f9a7def00b8cc259604322ef5b7a5c6ac232b）；claim61r-post-apply-check.json（SHA256 b1356352932fe77ca2f70052a1e8a442f48649e87ad4cfd219979b57d743fad3）；claim-review-batch61/local-test-receipt.json（SHA256 3724694ee73c95d103aea9b4bbba13cfc98013f8303da898049a8bbb9bcbea26）；claim-review-batch61/manifest.json（SHA256 4e3c5d7e9191e644764373aa266636f21f620504c7339f409f5bb511a6bda297）；claim61r-integration/candidate/apply-manifest.json（SHA256 5a14e910c308c937cb62c9d3a138f1968a6449a4b6c48abc4bbf8a34b352f465）；claim61r-root-verification.json。

---

Claim60 實際進度 — 2026-11-19T13:31:52.840Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim60 在既有公報 US8619459B1、US8648327B2、US8659003B2、US8659933B2、US8674724B2 與 US8723154B2（皆為 Crossbar，index-batch09）各加上一筆有界的 Claim 1 review，Claim review 數由 261 增為 267；沒有新增公報或 metadata 紀錄。其餘 116 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim59 提交（d04ca42）後的 R 為基準產生；批次腳本由 Claim59 實際執行的腳本（AGY 文字審查範本、AGY 三方 Claim 1 分支）以計數的逐字替換衍生，root approval 的權限文字逐字保留既有歷史並接上 Claim60 句。Claim 1 走 AGY 三方分支：六案 root 讀原頁的 Claim 1 與 AGY 讀值逐字一致；OpenAI 第 4 輪讀值五案逐字一致，US8619459B1 僅空白不同（root 註記）。US8723154B2 的 Claim 1 跨 PDF 第 22–23 頁。六案的 root 紀錄與衍生紀錄都在 claim60 資料夾；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。agy.exe 自動更新後依主控裁決 (a) 重新鎖定為 397f0acb（1.5.12），所有觀察者 run 都在新版上執行。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 261 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim60-20261119T133147Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：六案的 Claim 1 由 root 讀原頁（150 dpi 渲染圖，與 API 所用灰階圖逐點同灰階）後與兩個觀察者逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（第 5 輪圖、第 6 輪簡要說明），差異 root 都回原頁重看後維持自己的讀法（US8659933B2 第 2A 圖的 Vth1.1'、- Vth1.2' 經放大比對第 3A 圖字形確認）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。七案（含之後擱置的 US8750019B2）做到 r3：r1 的 9 項 Required 全部採納；r2 Required 0，可選項多數採納；r3 Required 0，可選項不採並記理由。US8659003B2 於 r2、其餘五案於 r3 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）一輪，封包壓在 150 KB 以內，reviewComplete 為 false（九個因大小未送的檔以 SHA-256 綁定）。兩項 Required 與管線第 10 步停止的修正都由主控複核，未再送 Codex：R1（選案腳本說明把前批 Claim59 寫成 Claim60）已改正；R2（agy.exe 重新鎖定紀錄路徑在說明文字與 provenance rules 欄仍為舊值）依裁決以勘誤紀錄 erratum-repin-path-20261119.json 處理，不重跑；第 10 步（source contract 讀到第 1 輪 source receipt）改為綁定並斷言本批 receipt-2，圖頁 runner 的舊 receipt 綁定以勘誤紀錄 erratum-source-receipt-binding-20261119.json 處理（29 張圖逐張 SHA 與 render、receipt-2 相符）。

擱置：US9230633B2（Everspin；AGY Claim 1 run 遭內容過濾擋下，依主控裁決移至下一個 API 分支批）；US8750019B2（簡要說明條目 FIG. 3A／3B 的 Vpth、Veth 下標寫法與 API 讀值不同，依上／下標常設規則記入缺口表，與 US6654284B2、US6740556B1 的 Claim 1 情況分開標示）。已做紀錄保留。缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim60-apply-receipt.json（SHA256 70488949900ae461563fbbe49bd996e80c2e3448c138f418a5a0a99681636a6f）；claim60-post-apply-check.json（SHA256 d81de845fd9eff40339ed49932cfb801c2656917c820577448005e902e064b45）；claim-review-batch60/local-test-receipt.json（SHA256 bcf99970a7fb89412f2ddaae9ec093cbd9f239f478c884ae143fd8a091eebf5e）；claim-review-batch60/manifest.json（SHA256 fe0c89c773379bf6c83d32906cbc852b772f57c32d817e6b1659c3d18ba27dab）；claim60-integration/candidate/apply-manifest.json（SHA256 9b0e8976fdbf21754e75a3455a4b98baacc0b8ae98cfa077ca7966ed9ab102c7）；claim60-root-verification.json。

---

Claim59 實際進度 — 2026-11-16T19:11:48.355Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim59 在既有公報 US6639842B1（SST）、US6735115B2 與 US6750504B2（eMemory，皆為 index-batch07）各加上一筆有界的 Claim 1 review，Claim review 數由 258 增為 261；沒有新增公報或 metadata 紀錄。其餘 122 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim58 提交（ab94ef0）後的 R 為基準產生；批次腳本由 Claim57 實際執行的腳本（AGY 文字審查範本、AGY 三方 Claim 1 分支）以計數的逐字替換衍生，root approval 的權限文字逐字保留 Claim54–57 歷史並接上 Claim58 原句與 Claim59 句。Claim 1 走 AGY 三方分支：三案 root 讀原頁的 Claim 1 與 AGY 讀值、OpenAI 第 4 輪讀值皆逐字一致。三案的 root 紀錄與衍生紀錄都在 claim59 資料夾；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 258 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim59-20261116T191143Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：三案的 Claim 1 由 root 讀原頁（150 dpi 渲染圖，與 API 所用灰階圖逐點同灰階）後與兩個觀察者逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（第 4、6 輪），差異 root 都回原頁重看後維持自己的讀法。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行。r1–r3 草稿的 auditRef 誤指 Claim57 稽核檔（衍生時批號未改），依主控裁決 (a) 三案各出 r4，只改 auditRef 一個欄位（腳本逐案證明），每案一次 AGY 結案審查，三案 Required 0 定稿（US6750504B2 的 Optional 1 項與 r3 相同，不採納）。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）一輪，封包壓在 150 KB 以內，reviewComplete 為 false（六個因大小未送的檔以 SHA-256 綁定）；唯一 Required（US6735115B2 一條案件限制只取到句尾片段）已改為定稿草稿的整句，修正 diff 由主控審核可，未送第二輪。US6639842B1 FIG. 2 註記「The label 28 is printed at both the junction and the n-type transistor; kept as printed.」因無引號、請求項範圍或行號錨點，未列入案件限制，仍在定稿草稿的 FIG. 2 註記中。選取階段的 baseline addendum 所記 265 是原八案的預估，三案實際為 261。image-identity 檢查依主控裁決改為只斷言有效案件，擱置案的影像另列為 held, not asserted。

擱置：US6768678B1（請求項封包估計超過上限）；US6654284B2、US6740556B1（兩個觀察者與 root 僅上／下標寫法不同，比對規則未涵蓋）；US6770950B2、US6788595B2（API 圖式簡單說明頁影像為同一 PDF 的另一渲染尺寸，image-identity 檢查不接受）；皆記入缺口表，已做紀錄保留。Claim57 起的缺口表其餘項目不變。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim59-apply-receipt.json（SHA256 70f4b51ace8b563cd22e3b031bd07bbb83f843858d19c6f21a06e21822e33d2c）；claim59-post-apply-check.json（SHA256 b48a2e56f3bfdf5a32619ca0a17e6d58dac1aa460936b90d6c1f080e40b6cb70）；claim-review-batch59/local-test-receipt.json（SHA256 d283dbaf4e9c6bc407643dad8eeccd23e84fb891df6ccea07c26d602f69639d4）；claim-review-batch59/manifest.json（SHA256 b8d9cce7c521f41c26a14851fa93a8ebbef2a68bfc45d54718b41d5146fde205）；claim59-integration/candidate/apply-manifest.json（SHA256 08941b45e2de966fc9f1a8eb8e6ef34b8900960199ae9739f647509306aca900）；claim59-root-verification.json。

---

Claim58 實際進度 — 2026-11-16T14:14:06.529Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim58 在既有公報 US6580645B1、US6628548B1（eMemory，index-batch04）與 US6639818B1（SST，index-batch07）各加上一筆有界的 Claim 1 review，Claim review 數由 255 增為 258；沒有新增公報或 metadata 紀錄。其餘 125 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim57 提交（80a2601）後的 R 為基準產生；批次腳本是 Claim57 實際執行的腳本（AGY 文字審查範本），併入 Claim53 已審的 API Claim 1 分支（任務工作區 claim58-preparation/merge；合成單元由主控審 diff 核可）。Claim 1 走 API 分支：三案 root 讀原頁的 Claim 1 與 OpenAI 第 4 輪讀值逐字一致（獨立的跨供應商觀察者）；AGY 讀值各有一處與 root 不同，root 回原頁重看後維持讀法，AGY 讀值原樣保留為異議。三案的 root 紀錄在 claim57 資料夾，本批衍生紀錄在 claim58-root-check；各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 255 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim58-20261116T141401Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：三案的 Claim 1 由 root 讀原頁（150 dpi 渲染圖，root 並看過 API 所用的圖）後與 OpenAI 讀值逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（第 4、6 輪），差異 root 都回原頁重看後維持自己的讀法。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行；US6580645B1 與 US6639818B1 於 r2 Required 0 定稿。US6628548B1 r2 Required 0 後，因管線 root-approval 斷言要求每句案件限制含引號錨點，依主控裁決 (b) 出 r3：只在 FIG. 3 註記一句加上原頁印刷的「"12B"」「"12A"」引號，事實不變；r3 AGY 審查 Required 0、Optional 0 定稿。OpenAI 與 Claude API 停用，未使用 API 文字審查。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）一輪：第一次因用量上限中止、無結果；縮小封包的一輪 reviewComplete 為 false（三個 merged/*.from-claim57.diff 未附於封包），唯一 Required（source-contract 殘差 diff 舊側 AGY_CLAIM1 顯示 Claim58 案件）經主控核對實際檔案後判定為封包呈現瑕疵；合成單元與 source-contract 的 API 分支區塊由主控審 diff 核可；r3 的一句改動未另送 Codex，由主控核對 diff。管線第 6 步的 root-facts 參數因批次更名誤指 claim58，已改為 claim57 並記錄（主控同意）。

擱置：Claim57 起的缺口表不變（US6570809B1、US6590825B2、US6566706B1）；US7259410B2、US10964388B2 仍列缺口表。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim58-apply-receipt.json（SHA256 75e45bef37ca281bd64b0a962bd0919bfd0a5e93b2a969bd1be9ff2fad6bac8c）；claim58-post-apply-check.json（SHA256 49b7cfacbf5c629469d9321cbd4ea572812ca1b53bc72019e1849e8466586c8f）；claim-review-batch58/local-test-receipt.json（SHA256 f14d10647c94a9b943c530e56997678920a44a8bebda088dcd8647b1f3d49330）；claim-review-batch58/manifest.json（SHA256 47052b92bc1bf51146ea896caa716134ca838b08a2faeeaa76b702bea0773e0c）；claim58-integration/candidate/apply-manifest.json（SHA256 20711e2ce8dfa21cf98246d382d0853d3bcf962f79b7720c39db2a1a3df07cc1）；claim58-root-verification.json。

---

Claim57 實際進度 — 2026-11-16T09:04:16.676Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim57 在既有公報 US6534817B2（eMemory，index-batch04）與 US6591327B1（SST，index-batch05）各加上一筆有界的 Claim 1 review，Claim review 數由 253 增為 255；沒有新增公報或 metadata 紀錄。其餘 128 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim53 提交（0f3e1a4）後的 R 為基準產生；批次腳本取自主控放行的 AGY 文字審查範本（任務工作區 template-agy-20261115 第 3 版：Claim55 實際執行的腳本，文字審查與定稿區塊逐字換成 Claim47 的 AGY 區塊）與 Claim55 實際執行的其餘腳本。Claim 1 走 AGY 分支：兩案 root 讀原頁的 Claim 1 與 AGY 讀值、OpenAI 第 4 輪讀值皆逐字一致。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim57-root-check/provenance-statements-v4-20261115.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 253 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim57-20261116T090412Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：兩案的 Claim 1 由 root 讀原頁（150 dpi 渲染圖，與 API 讀取所用的灰階圖逐像素同值）後與兩位觀察者逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 OpenAI 讀圖（第 4、6 輪），差異 root 都回原頁重看後維持自己的讀法。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：AGY gemini-4-hydrogen-high（Gemini，與作者 Claude 跨供應商），每案每輪一次、一次一個執行；r1 後 root 處置意見並產生 r2，兩案 r2 皆 Required 0 為定稿。OpenAI API 已停用（額度用盡），先前兩次 r1 請求皆為 HTTP 429、無審查結果，未使用；Claude API 停用。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查由 Codex 執行（與作者跨供應商）：第一次因用量上限中止、無結果；精簡封包的第 1 輪 1 項 Required（兩處說明句把 Claim57 的 AGY 定稿歸因於 2026-11-14 的指示）與 1 項 Optional（標頭來源名稱）已修正，2 項 Optional 不採納並記錄理由；第 2 輪確認 Required 0。範本切換本身經 Codex 兩輪審查，第 2 輪的 4 項修正由主控審 diff 核可、未再經隔離審查。

擱置：US6570809B1（只印 FIG. 1–2）、US6590825B2（申請專利範圍文字超過輸入上限）、US6566706B1（說明與圖封包分割後仍超過上限）列入缺口表；US6580645B1、US6628548B1、US6639818B1 的 AGY Claim 1 讀值與 root 不同（root 重看後維持讀法），依主控裁決移至 Claim58 走 API 分支。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim57-apply-receipt.json（SHA256 2b8036d969577fa8e131172481584755ffabe8e48c662d0acf7a008aa78be537）；claim57-post-apply-check.json（SHA256 54f3cce21f122cb00ef55bf456e75dccf89c82b79ddbd7a1b3959146ce3abac4）；claim-review-batch57/local-test-receipt.json（SHA256 3b4165f0c2aec05e3550ba3a9e95a638f81895752f5f38d44ff892649c231e0e）；claim-review-batch57/manifest.json（SHA256 8f0a7d47160b85cf9389874ade74ee0c322e88fddfb37255939306a67ca87c55）；claim57-integration/candidate/apply-manifest.json（SHA256 2b3e183d8c42a872dc04ce0496f7267a58230f0508f7d2b623b0ed904a3c373c）；claim57-root-verification.json。

---

Claim53 實際進度 — 2026-11-16T04:00:58.361Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批 Claim53（任務工作區 claim53r 資料夾）在既有公報 US10255980B2（eMemory）、US9373398B1（Adesto，皆 index-batch35）與 US6396743B1（SST，index-batch11）各加上一筆有界的 Claim 1 review，Claim review 數由 250 增為 253；沒有新增公報或 metadata 紀錄。其餘 130 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim56 提交（0e33af6）後的 R 為基準產生，隔離候選以 Claim56 實際套用的流程腳本衍生；Claim 1 走依主控裁決恢復的 root-api-claim1 分支（取自 Claim46 版本，套入 Claim56 範本，兩輪審查加一次限定確認輪，最後一處 diff 由主控審核），獨立的跨供應商 Claim 1 觀察者為 OpenAI API 讀值，三案都與 root 逐字元一致。各案 AGY 情形：US10255980B2 的 AGY Claim 1 執行失敗（無轉寫，保留失敗紀錄）；US9373398B1 與 US6396743B1 的 AGY 讀值與 root 不同，root 回原頁重看差異處後維持讀法，AGY 讀值保留為異議紀錄。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim53r-root-check/provenance-statements-v4-20261116.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 250 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim53r-20261116T040054Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：三案的 Claim 1 都由 root 讀原頁（150 dpi 渲染圖），root 先檢視 API 讀取所用的圖，再與觀察者逐字比對。圖 1–3 與圖式簡單說明頁每頁有一次 AGY 讀圖與一次 API 讀圖（US10255980B2、US9373398B1 為 Claude API cv1，US6396743B1 為 OpenAI 第 4、6 輪），差異 root 都回原頁重看後維持自己的讀法；root 圖紀錄中的圖數說明以勘誤更正，原紀錄不改寫。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

文字審查：OpenAI API（gpt-6.1-sol，與作者 Claude 跨供應商）r1–r6；定稿 US10255980B2 為 r3，US9373398B1 為 r4，US6396743B1 為 r6，最後一輪各部分 Required 0。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。

已知限制：隔離審查第 1 輪（OpenAI，兩部分各四位審查者）18 項 Required 全數修正；第 2 輪 2a 一項 Required（provenance 產生器 rule 7 未核對三方紀錄與 root 複核）修正為 provenance 第 4 版；2b 的 OpenAI API 三次嘗試均為 HTTP 429（四位平行、單一序列、專案擁有者 確認用量後再一次），Codex 第一次因用量上限未執行，改由 Codex（與作者跨供應商；與 OpenAI API 同供應商、不同通道）審查一次，三項 Required 修正後由主控審 diff 核可，未再經隔離審查。定稿管線步驟 7 的範本同批檢查因 claim53r 資料夾前綴而失敗，依主控裁決改為明確的資料夾名檢查，由主控核可、未經隔離審查。

擱置：US10964388B2（API 封包含非 Claim 1 頁 PDF36、37，Claim 1 僅在 PDF36，API 分支無 packetPagesNotClaim1，列入缺口表）；US7259410B2（root 重看後維持 electromechanically，OpenAI 讀 electro-mechanically，等待跨供應商觀察者）。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim53r-apply-receipt.json（SHA256 d5c293d491f14145d579ade46f8eab9db6c4e088eb488c3e5c957cffc0f22410）；claim53r-post-apply-check.json（SHA256 0502c06f03464ebf47952687d14d965b036696329c298f8e91003e0e04e281d3）；claim-review-batch53/local-test-receipt.json（SHA256 2539d932497dbcf1423cadf9ab4bfa7497b42d45459509c3f06476b7776df86c）；claim-review-batch53/manifest.json（SHA256 b22240f0c9708c9454992106dc0df24454db365ed25864c292f0af1d5e418ea5）；claim53r-integration/candidate/apply-manifest.json（SHA256 77445fa49681fd83398ebb1e3a8b004344f63738b3e087c6520faae4b89bd7e8）；claim53r-root-verification.json。

---

Claim56 實際進度 — 2026-11-15T16:31:03.853Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批為 A2 組第三批，在既有公報 US6441443B1、US6490196B1（eMemory，index-batch04）與 US6487116B2、US6529409B1（SST，index-batch05）各加上一筆有界的 Claim 1 review，Claim review 數由 246 增為 250；沒有新增公報或 metadata 紀錄。其餘 133 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim55 提交（a6d0d07）後的 R 為基準產生，隔離候選以 Claim55 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim55 的實際收據與交付紀錄）。依主控 2026-11-15 裁決 (a)，本批續取 A2 組第 17–24 案，資格判斷沿用 Claim42 已隔離審查的 A 組條件，未放寬其他檢查。8 案中四案擱置：US6369420B1、US6429075B2 只印第 1、2 圖，US6396742B1 有 148 項請求項（claims 審查封包估計超過 40,000 bytes 上限，未建封包），三案列入缺口表，未補值、未放寬；US6396743B1 的 AGY Claim 1 讀值漏一字（原頁印「each first transistor」），稽核閘門要求 AGY 與 root 逐字相符而不放寬，依主控裁決移出本批、併入 Claim53 的 root-api-claim1 分支（OpenAI 讀值與 root 逐字相符），AGY 讀值照實保留為異議紀錄。第一觀察者為既有 OpenAI 讀值（第 4、6 輪；其灰階圖與 root 讀的 RGB 渲染每個像素灰階值相同）；AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、圖 1–3 與圖式簡單說明頁各一次（含已擱置的 US6396743B1 共 23 次，皆為 attempt-1 完成，逐一執行）。Claude API 已停用，文字審查依主控指示改用 OpenAI API（gpt-6.1-sol，與作者 Claude 跨供應商），以 send-text-parallel.py 送出（第一個請求單獨實測後才平行），r1 10 份、r2 10 份、r3 4 份、r4 4 份，共 28 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型。送審封包的文字副本由 PDF 的文字層依各頁行號位置分欄；root 讀原頁是唯一依據。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim56-root-check/provenance-statements-v4-20261115.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 246 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim56-20261115T163059Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 讀原頁（150 dpi 渲染圖）並與兩位觀察者逐字比對，四案都逐字元一致。圖 1–3 與圖式簡單說明共 15 頁，每頁有一次 AGY 讀圖與 OpenAI 既有讀圖，root 與兩者比對；差異 root 都回原頁重看後維持自己的讀法（例如 US6487116B2 的圖說以斜體印「Prior Art」與「FIG._1」，觀察者省略或改寫；US6529409B1 第 1 圖的「(PRIOR ART)」API 未列）。root 的 Claim 1 邊界紀錄有兩處位置不精確（US6441443B1 終點、US6490196B1 起點），以勘誤更正，原紀錄不改寫。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。

文字審查：r1 十五項 Required 在 r2 處置；r2 六項 Required（US6396743B1、US6487116B2）在 r3 修正；隔離審查第 1 輪指出 US6441443B1 的 Claim 1 終點位置有誤，該案與 US6490196B1 因 root 勘誤出 r4，r3、r4 皆 Required 0。定稿：US6529409B1 為 r2，US6487116B2 為 r3，US6441443B1、US6490196B1 為 r4，最後一輪各部分 Required 0。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US6487116B2 請求項 2 印「The new integrated circuit memory system」、圖式簡單說明印「sows」；US6441443B1 請求項 7 引用請求項 1 未記載的「said trapping layer」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

已知限制：隔離審查為完整兩輪（OpenAI，各四位審查者），第 2 輪的六項 Required 皆屬說明文字與紀錄精確度；依主控裁決修正後，另加一次限定範圍的確認輪（只審這六項與其修正），結果 Required 0。root 比對紀錄器在本批有三處有紀錄的放寬讀取規則（字母標號、圖號前的「Prior Art」、圖式簡單說明動詞「sows」），比對仍為精確集合比對。

選案說明：依主控 2026-11-15 指示，自 132 案清單依序每批取 8 案；A2 組共 74 案，本批為第 17–24 案（4 案擱置）。B3／B4／B5 組不在本批處理，未放寬閘門。Claim53 批號保留給四個待決案（US10255980B2、US10964388B2、US9373398B1、US6396743B1）。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim56-apply-receipt.json（SHA256 ab421d36b6894d02f1751f031741c9477bf5d76a3e6c95c3a6ace675e66a3391）；claim56-post-apply-check.json（SHA256 96e472bae17f6a7846ba9806e0b583d333993e12f674d4adc05f7076e9bf32a3）；claim-review-batch56/local-test-receipt.json（SHA256 da38da8009897aa54129de84cd5264f90be81423543d241d20bf532ae3f81eb0）；claim-review-batch56/manifest.json（SHA256 9b00a8594490969859ad18583d916bb6cd3912e6480f28493d9234688ec331fe）；claim56-integration/candidate/apply-manifest.json（SHA256 f3e1a8f2df42839df6e122dc2f63de93fc86ca85d78abc3ac5e5ecef7eb1a9f9）；claim56-root-verification.json。

---

Claim55 實際進度 — 2026-11-15T12:06:20.788Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批為 A2 組第二批，在既有公報 US5289411A、US6141251A（SST，index-batch07）、US5373467A、US5475634A（SST，index-batch08）與 US5479609A、US5982665A（SST，index-batch11）各加上一筆有界的 Claim 1 review，Claim review 數由 240 增為 246；沒有新增公報或 metadata 紀錄。其餘 137 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim54 提交（08946d7）後的 R 為基準產生，隔離候選以 Claim54 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim54 的實際收據與交付紀錄）。依主控 2026-11-15 裁決 (a)，本批續取 A2 組，資格判斷沿用 Claim42 已隔離審查的 A 組條件，未放寬其他檢查。清單本批 8 案中兩案擱置並列入缺口表，未補值、未放寬：US5386158A 只印第 1、2 圖（FIG. 1、2a、2b），US6282145B1 有 135 項請求項，claims 審查封包估計超過 40,000 bytes 上限（未建封包）。第一觀察者為既有 OpenAI 讀值（第 5–6 輪；其灰階圖與 root 讀的 RGB 渲染每個像素灰階值相同）；AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、圖 1–3 與圖式簡單說明頁各一次（六案共 27 次，皆為 attempt-1 完成，逐一執行；擱置兩案未執行）。文字審查依主控指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），以 send-text-parallel.py 平行送出，r1 13 份、r2 13 份、r3 4 份、r4 5 份，共 35 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型。送審封包的文字副本由 PDF 的 OCR 文字層依各頁行號位置分欄；root 讀原頁是唯一依據。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim55-root-check/provenance-statements-v4-20261115.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 240 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim55-20261115T120615Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：六案的 Claim 1 都由 root 讀原頁（150 dpi 渲染圖）並與觀察者逐字比對，AGY 的轉寫六案都逐字元一致；OpenAI 讀值五案逐字一致，US5475634A 只差每個要件行開頭的一個空白（其輸出本身的空白，非印刷差異）。US5475634A 的 Claim 1 跨 PDF 第 10–11 頁，依頁分段記錄。圖 1–3 與圖式簡單說明共 21 頁，每頁有一次 AGY 讀圖與 OpenAI 既有讀圖，root 與兩者比對；差異 root 都回原頁重看後維持自己的讀法（例如 US5475634A 第 1a 圖匯流排寬度 8 印九次，AGY 說七次；US5289411A 第 1a 圖的 FIG. 1 與 FIG. 1b 是圖例文字，API 列為圖號）。root 紀錄中 US5373467A 第 3 圖輸入標號誤打為 CEX（原頁印 CE 加下沉小寫 x，兩觀察者皆讀為 CEx），以勘誤更正；root 對 US5289411A 第 1a 圖 AGY 讀值的重看說明有誤（AGY 原寫有空格），另以更正紀錄更正；原紀錄皆不改寫。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。

文字審查：r1 十二項 Required（六案皆有）與三十三項 Optional 在 r2 處置；r2 三項 Required（US5289411A、US5373467A）在 r3 修正；r3 Required 0。隔離審查第 1 輪發現 US5475634A 第 3 圖註記把高電壓源輸出 38 的連接歸給線 39（同段原文 US5289411A 已在 r3 改為耦合器 65），以及 US5373467A 第 2 圖中文註記未照圖式簡單說明用語，兩案因此出 r4（只改圖式註記），r4 Required 0。定稿：US5289411A 為 r3，US5373467A、US5475634A 為 r4，US5479609A、US5982665A、US6141251A 為 r2，最後一輪各部分 Required 0。兩輪隔離審查的意見都已處置（記錄說明的不精確以更正紀錄更正，處置檔記於任務工作區）。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US6141251A 請求項 3 印「in an program operation」；US5373467A 請求項 4 的 cell 印為單數）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

已知限制：搬移作廢中間檔時，四份已作廢的案件稽核稿（US5289411A、US5475634A、US5479609A、US5982665A）因同名被覆寫而遺失，只影響已重建的作廢稿；SHA-256 與經過記於任務工作區 claim55-preparation/superseded-selection-2/LOSS-RECORD.json，搬移工具已改為遇同名或目的地已存在即拒絕。

選案說明：依主控 2026-11-15 指示，自 132 案清單依序每批取 8 案；A2 組共 74 案，本批為第 9–16 案（2 案擱置）。B3／B4／B5 組不在本批處理，未放寬閘門。Claim53 批號保留給已補上跨供應商觀察者（Codex）的四個待決案。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim55-apply-receipt.json（SHA256 a81f0e16a8c60be5d6917325d597fea9090c96a2f0b50ebd567115754f14f354）；claim55-post-apply-check.json（SHA256 65c10db0b578d84a5bc2e66f61edc3699b46ba8c9e41131f9001b159fa9833b8）；claim-review-batch55/local-test-receipt.json（SHA256 6115e03a5891e1c96d073c218c67923421cbf0e7f3711bade8db7811b6d2eaf1）；claim-review-batch55/manifest.json（SHA256 39d59b5389b37d9343bb7321d7deda4998c0f4424437201dd18081eff309cc6f）；claim55-integration/candidate/apply-manifest.json（SHA256 c2716568c113f140fd69b2eb9241d288d13d73d9921189379c0730a7540ba29b）；claim55-root-verification.json。

---

Claim54 實際進度 — 2026-11-15T09:01:46.099Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批為 A2 組第一批，在既有公報 US5045488A、US5067108A、US5202850A、US5226006A、US5278087A、US5369609A（SST，index-batch08）與 US6711064B2（eMemory，index-batch07）各加上一筆有界的 Claim 1 review，Claim review 數由 233 增為 240；沒有新增公報或 metadata 紀錄。其餘 143 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim52 提交（e24a27d）後的 R 為基準產生，隔離候選以 Claim52 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim52 的實際收據與交付紀錄）。依主控 2026-11-15 裁決 (a)，本批取 A2 組（舊格式證據、payload 決定值 evidence-complete-metadata-eligible、無 eligible 旗標），資格判斷沿用 Claim42 已隔離審查的 A 組條件（只在無 eligible 旗標時把該決定值視同合格，明確 false 一律不過），未放寬其他檢查。清單第二案 US6222765B1 只印第 1、2 圖，而 R 的 ClaimReview 驗證要求第 1–3 圖對齊，依裁決停下並列入待決，未補值、未放寬。第一觀察者為既有 OpenAI 讀值（第 4–6 輪；其灰階圖與 root 讀的 RGB 渲染每個像素灰階值相同）；AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、圖 1–3 與圖式簡單說明頁各一次（七案共 38 次，皆為 attempt-1 完成，逐一執行；擱置案的 4 次保留不用）。文字審查依主控指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），以 send-text-parallel.py 平行送出，r1 16 份、r2 17 份、r3 5 份、r4 17 份、r5 6 份、r6 2 份，共 63 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型。送審封包的文字副本由 PDF 的 OCR 文字層依各頁行號位置分欄；root 讀原頁是唯一依據。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim54-root-check/provenance-statements-v4-20261115.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 233 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim54-20261115T090140Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：七案的 Claim 1 都由 root 讀原頁（150 dpi 渲染圖）並與觀察者逐字比對，AGY 的轉寫七案都逐字元一致；OpenAI 讀值五案一致，兩案各有一處差異由 root 回原頁確認並維持自己的讀法（US5045488A 原文印「to form. recrystallized」為句點，API 讀成逗號；US6711064B2 的 P+ 上標加號 API 寫成上標字元）。US6711064B2 的 Claim 1 跨 PDF 第 13–14 頁，依頁分段記錄。圖 1–3 與圖式簡單說明共 31 頁，每頁有一次 AGY 讀圖與 OpenAI 既有讀圖，root 與兩者比對；差異 root 都回原頁重看後維持自己的讀法（例如 US5369609A 第 2 圖記憶胞標號 42mn1、42mn2，API 讀成 42am1、42am2；US6711064B2 第 1 圖簡單說明的「cross section」，AGY 漏「cross」）。root 紀錄中 US5202850A 第 3 圖簡單說明條目漏一個空格（原文「FIG. 3(a-i)」），以勘誤更正，原紀錄不改寫。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。

文字審查：r1 兩項 Required（US5045488A 說明書段落提及圖號、US5202850A 第 1 圖 28／29 標號差異）與十三項 Optional 在 r2 採用；r2 兩項 Required（US5067108A 更正證明頁的說法、US6711064B2 Claim 1 行號範圍）在 r3 修正；隔離審查第 1 輪發現草稿的 auditRef 仍指向 Claim52 稽核檔，七案因此出 r4（內容不變）；r4 三項 Required（US5045488A 請求項 6 改寫、US5226006A 對 FIG. 2b 的缺漏性陳述、US5369609A 第 2 圖的一致性範圍）在 r5 修正；r5 兩項 Required（US5369609A 第 3 圖線 39／38 方向與 CLOCK）在 r6 修正。定稿：US5067108A、US5202850A、US5278087A、US6711064B2 為 r4，US5045488A、US5226006A 為 r5，US5369609A 為 r6，最後一輪各部分 Required 0。兩輪隔離審查的意見都已處置（說明文字與既有紀錄的不精確以勘誤紀錄更正，處置檔記於任務工作區）。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US5278087A 請求項 2 未印所依附之請求項號；US5226006A 圖式簡單說明列 FIG. 2a、2b，圖面印一個 FIG. 2）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-15 指示，自 132 案清單依序每批取 8 案；A2 組共 74 案，本批為前 8 案（1 案擱置）。B3／B4／B5 組不在本批處理，未放寬閘門。Claim53 批號保留給補上跨供應商觀察者後的待決案。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim54-apply-receipt.json（SHA256 9bca090e56ce8c3df8a5c2582d3cb51bcce10d52552a9167bcb4efcf9040d49a）；claim54-post-apply-check.json（SHA256 978129c88a369c744561ee558f16f213912a73db0b61a4e8e58f4f695c744f5e）；claim-review-batch54/local-test-receipt.json（SHA256 bb0272d1d40c188f907b367ef0f1849affd38e9645f90d430aedee867e4d7fe7）；claim-review-batch54/manifest.json（SHA256 9ace5b4ca58077924bc1a59e29e7a747f4c125287b11e0ad41df46febbd1a941）；claim54-integration/candidate/apply-manifest.json（SHA256 6661a7b18001043565aa2aa6631089aa67302499f38f8745299f647322fb0519）；claim54-root-verification.json。

---

Claim52 實際進度 — 2026-11-15T06:48:03.291Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有公報 US10181342B2（eMemory）、US11222696B1（Crossbar）、US11908513B2（SST）與 US10636480B2（Adesto）各加上一筆有界的 Claim 1 review（皆為 index-batch35 來源），Claim review 數由 229 增為 233；沒有新增公報或 metadata 紀錄。其餘 150 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim51 提交（783a339）後的 R 為基準產生，隔離候選以 Claim51 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim51 的實際收據與交付紀錄）。依主控 2026-11-15 裁決，原屬 Claim53 準備的 US10636480B2 併入本批，其 root 紀錄、AGY 執行與來源檔留在原寫入的 claim53 資料夾；US10255980B2（AGY 被內容安全過濾擋下）與 US10964388B2（AGY 多讀「volatile」）擱置並列入待決清單，等跨供應商觀察者。第一觀察者為 Claude API 的 cv1 讀值（與 root 同供應商，不主張獨立觀察）；AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、圖 1–3 與圖式簡單說明頁各一次（四案共 19 次，皆為 attempt-1 完成，逐一執行）。文字審查依主控指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），以 send-text-parallel.py 平行送出，r1、r2 各 8 份、r3 4 份，共 20 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型。三案送審封包用 PDF 文字層依字詞位置分欄；US11908513B2 全份 49 頁無文字層，審查封包的文字副本依主控 2026-11-14 裁決用本機 Windows OCR 產生並逐欄標明；root 讀原頁是唯一依據，OCR 文字不寫入 R 的內容；該案的全份無文字層檢查在測試中執行並通過。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim52-root-check 與 claim53-root-check 的 provenance-statements-v4-20261115.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 229 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim52-20261115T064758Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 讀原頁（150 dpi 渲染圖）並與觀察者逐字比對，AGY 與 Claude API 的轉寫在四案都逐字元一致；root 另檢視觀察者讀的 cv1 影像，確認同一段 Claim 1 文字與行位置。圖 1–3 與圖式簡單說明共 15 頁，每頁有一次 AGY 讀圖與 Claude API 既有讀圖，root 與兩者比對；差異 root 都回原頁重看後維持自己的讀法（例如 US11222696B1 第 1 圖的 LIO_0、LIO_1、LIO_7，API 讀成 UIO；US10181342B2 流程圖的出口文字 API 未列在標號欄；US11908513B2 第 1 圖的上標正負號 AGY 寫成上標字元）。cv1 影像為 1700x2200，與 root 讀取的渲染尺寸不同，保留於紀錄但不列為圖頁影像觀察。root 紀錄的兩處說明書定位以勘誤更正（US11222696B1 說明書第 14 欄第 32–65 行；US11908513B2 第 2 圖段落起於第 2 欄第 24 行），五處誤放在不確定事項的計數觀察以勘誤歸回圖面結構，原紀錄不改寫。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍；US11908513B2 的圖 1–3 為先前技術圖。

文字審查：r1 八份全部 Required 0，二十項 Optional 中七項在 r2 採用；r2 八份中一項 Required（US11908513B2 的 Claim 1 行號，root 重讀第 49 頁邊欄行號確認第 27 欄第 22–35 行正確，r3 封包附上 root 的起訖行紀錄），另 US10181342B2 中文一處重字在 r3 修正；r3 四份全部 Required 0。定稿：US10181342B2 與 US11908513B2 為 r3，US11222696B1 與 US10636480B2 為 r2。兩輪隔離審查的意見都已處置（第 2 輪一項不採用：出處紀錄保留擱置案的時間線條目，理由記於處置檔）。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US11222696B1 說明書以「FIG. 2 illustrates an example processing element 200」描述圖面第 3 圖的方塊 300；US10636480B2 第 1 圖印 SCLK、說明書稱 SCK）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-15 指示，從 B1 以外具 Claude API 讀值的案件中選案；擱置案列於任務工作區 pending-claim1-observers/pending-claim1-list-20261115.json，Claim53 批號保留給補上跨供應商觀察者後的待決案。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim52-apply-receipt.json（SHA256 a4c2dd5c7c7f867da7ca152fd790ffa9a7bc0edda3cc852ca354cd2b6ec40ee2）；claim52-post-apply-check.json（SHA256 6c61f4e9c3a8e2146901caa60c773c92aa2d3cc992e73a8e67455c410de2c9de）；claim-review-batch52/local-test-receipt.json（SHA256 214e0b67f89ec8430e8966bd8b660c2edf5dcdeeb4797a07b1b1caf48575e8e5）；claim-review-batch52/manifest.json（SHA256 874bb6d70bc3e537b77616bba46f1e4fbedf41b066af0972b442a47ff266fefd）；claim52-integration/candidate/apply-manifest.json（SHA256 e9c27c6b43017ac9f511fe1c8a7e85956e6af4f3b03c986b118aa41b2bb0119f）；claim52-root-verification.json。

---

Claim51 實際進度 — 2026-11-15T02:23:46.598Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US7274064B2、US7274078B2、US7280394B2（index-batch09 來源）、US7301802B2（index-batch10 來源）與 Everspin 公報 US12165684B2（index-batch20 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 224 增為 229；沒有新增公報或 metadata 紀錄。其餘 154 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim50 提交（e93557f）後的 R 為基準產生，隔離候選以 Claim50 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim50 的實際收據與交付紀錄）。AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、38 張圖頁與圖式簡單說明頁各一次（共 43 次，皆為 attempt-1 完成，逐一執行；agy.exe 沿用 Claim48 重新釘選的版本）。文字審查依主控指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），共 26 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型；三案的 specfig 封包超過輸入上限，依主控 2026-11-14 規則拆為 specfig-a／-b，各份只附其欄位依據的來源，送前以機械檢查核對每份引用的頁與欄都已附上，兩份都須 Required 0。五案送審封包用到的頁都沒有 PDF 文字層（US12165684B2 全份 17 頁皆無），審查封包的文字副本依主控 2026-11-14 裁決用本機 Windows OCR 產生並逐欄標明「local OCR copy, not the PDF text layer」；root 讀原頁是唯一依據，OCR 文字不寫入 R 的內容；US12165684B2 的全份無文字層檢查在測試中執行並通過。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim51-root-check/provenance-statements-v4-20261115.json）；只對 AGY 讀值主張獨立觀察，API 讀值不主張。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 224 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim51-20261115T022341Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：五案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對。五案的 AGY 原圖轉寫都與 root 逐字元一致；第 5 輪 API（OpenAI）轉寫在四案逐字元一致，US7274064B2 只在空白處不同（原頁第 91 欄第 32 行單獨印「and」，API 保留該換行），root 看原頁確認並記錄註記。圖 1–3 與圖式簡單說明共 38 頁，每頁有一次 AGY 讀圖與第 6 輪既有 API 讀圖，root 與兩者比對；差異 root 都回原頁重看後維持自己的讀法：US12165684B2 第 3 圖每個方塊名稱與其編號印在同一個標示（如「SENSEAMPS 301」），兩個觀察者都把兩者合寫，AGY 另把兩個 305 標上位置；第 2 圖的座標軸刻度被 API 列為標號；三件 Bertin 公報第 3C 圖印「90”」，AGY 寫成兩個撇號；US7274078B2 PDF11 的「Figure 1」是 FIGS. 1A–1B 上方的頁標題（說明書以結構 100 為 FIG. 1(A)、110 為 FIG. 1(B)），兩個觀察者都把它列為一張圖，AGY 並把上排的標號歸給它。四件 Nantero 公報的第 6 輪影像為 1272x1639，與 root 讀取的 1280x1650 渲染尺寸不同，保留於紀錄但不列為影像觀察；US12165684B2 的四頁 API 影像與渲染同尺寸且逐像素亮度一致，列為影像觀察。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍；三件 Bertin 公報的圖 1 為先前技術圖。

文字審查：r1 十三份中四項 Required（US12165684B2 中文把請求項「are selectively configured」寫成「可選擇性設定」三處；US7301802B2 英文請求項 36 漏「capable of being」），連同三項 Optional 在 r2 修正；r2 十三份全部 Required 0，Optional 依停止規則只修會讓紀錄失實的，沒有需要修改的。送出前四次隔離審查的意見都已處置。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US7280394B2 請求項 6 印「the electrically state」、請求項 8 印「the fabric」而請求項 1 未引入 fabric；US7301802B2 請求項 9、14、23 印「an adjacent cells」；三件 Bertin 公報說明書第 3C 圖段落印「to electrically release-plate dielectric surface 96」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-14 指示，從 10 案（既有第 5 輪 Claim 1 與第 6 輪圖及簡單說明讀值）中取 Claim50 未做的 5 案，不新增讀圖請求。這 10 案除擱置的 US7259410B2（列入待決清單）外都已完成。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim51-apply-receipt.json（SHA256 78d970d4a0a28eff49fd760b11d245c5e499785aed4f30c82c01f55e1469b5a2）；claim51-post-apply-check.json（SHA256 2ec5493699e010e6243d9a259a3f23bbecc8293c1baba7f3b5ab1c46092e5a0a）；claim-review-batch51/local-test-receipt.json（SHA256 b3c874c322c8cd8b0d41fa583521e502d7817e433d6051db7a67cb9a3d17cef5）；claim-review-batch51/manifest.json（SHA256 522a698ccee7d55d4fcc49a236c930878b3c870726353691527c51a584c505c9）；claim51-integration/candidate/apply-manifest.json（SHA256 dc012b212ab97438720f309b02ff4082ff022aca4010be03b9ef394fb13516cd）；claim51-root-verification.json。

---

Claim50 實際進度 — 2026-11-15T01:05:07.367Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US7211854B2、US7264990B2（index-batch08 來源）與 US7268044B2、US7269052B2（index-batch09 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 220 增為 224；沒有新增公報或 metadata 紀錄。其餘 159 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim49 提交（6e4e0c8）後的 R 為基準產生，隔離候選以 Claim49 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim49 的實際收據與交付紀錄）。AGY gemini-4-hydrogen-high 為第二觀察者：四案共用 32 次（每案 Claim 1 一次、28 張圖頁與圖式簡單說明頁各一次，皆為 attempt-1 完成；擱置案的 13 次保留但不使用；agy.exe 沿用 Claim48 重新釘選的版本）。文字審查依主控 2026-11-14 指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），共 20 次請求；r2 的第 7 筆因控制器回 provider-round-budget-exhausted 停止、未重試，主控確認解除上限的遷移 text-anthropic-uncapped-20261114 已套用並驗證後，同一送出工具只送未送的 4 筆。結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型；超過輸入上限的 specfig 封包依主控 2026-11-14 規則拆為 specfig-a／-b，各份只附其欄位依據的來源，送前以機械檢查核對每份引用的頁與欄都已附上，兩份都須 Required 0。缺 PDF 文字層的頁（各案 Claim 1 頁與部分說明書頁），審查封包的文字副本依主控 2026-11-14 裁決用本機 Windows OCR 產生並逐欄標明「local OCR copy, not the PDF text layer」；root 讀原頁仍是唯一依據，OCR 文字不寫入 R 的內容。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim50-root-check/provenance-statements-v4-20261114.json）；只對 AGY 讀值主張獨立觀察，API 讀值不主張。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 220 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim50-20261115T010457Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對；四案的 AGY 原圖轉寫與第 5 輪 API（OpenAI）轉寫都與 root 逐字元一致。圖 1–3 與圖式簡單說明共 28 頁，每頁有一次 AGY 讀圖與第 6 輪既有 API 讀圖，root 與兩者比對；差異 root 都回原頁放大重看後維持自己的讀法：US7264990B2 PDF13 與 US7269052B2 PDF4 第 3 圖第三個視圖旁印的「3a」是指向插圖第 3a 圖的標示，root 記為其他印刷文字而非參考標號；US7264990B2 第 3a 圖比例尺文字首位數字被顯微影像紋理遮糊，root 記為「?00 nm」，API 暫讀為「800 nm」；API 把 US7269052B2 第 3 圖的圖說與 (i)–(v) 視圖標記合寫。第 6 輪圖頁與簡單說明影像為 1272x1639，與 root 讀取的 1280x1650 渲染尺寸不同，保留於紀錄但不列為影像觀察。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍；US7211854B2 與 US7268044B2 的圖 1 為先前技術圖。

文字審查：r1 十份中一份有 Required（US7211854B2 中文 Claim 5 漏「in magnitude」），連同四項顯示內容超出 root 紀錄的 Optional 在 r2 修正；r2 十份全部 Required 0，Optional 依停止規則只修會讓紀錄失實的，沒有需要修改的。送出前四次隔離審查的意見都已處置。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US7211854B2 請求項 8 印「the fabric」而請求項 1 未引入 fabric，US7264990B2 圖式簡單說明印「FIGS. 3-3a illustrates」，US7264990B2 與 US7269052B2 說明書印「electrode 206 (see FIG. 2B)」而第 2B 圖未印 206）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-14 指示，以 6e4e0c8 為基準，從 10 案（既有第 5 輪 Claim 1 與第 6 輪圖及簡單說明讀值）中取 5 案，不新增讀圖請求。US7259410B2 擱置：AGY 把原頁印的「nanofabric」讀成「nanotube fabric」，API 只差行尾斷字，沒有觀察者逐字一致；依主控裁決不放寬 Claim 1 關卡、列入待決清單另案處理。其餘 5 案由 Claim51 進行。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim50-apply-receipt.json（SHA256 9cdabc1f8f1b7b13dd4e83893150f7449b3a71d26b20189109976b13a07e0d2f）；claim50-post-apply-check.json（SHA256 3aff868d3097096d393cb73359a4d4580212730fe0c2096aa826a663a15e3c14）；claim-review-batch50/local-test-receipt.json（SHA256 c33018bd330f47c5a58f89ffe5c763ffc720c301d48b890a7bc8fc0810da29a2）；claim-review-batch50/manifest.json（SHA256 589192929b74682da3a91727c1c76433c0f37fd1302706d618bab219fb6e68e6）；claim50-integration/candidate/apply-manifest.json（SHA256 744f8b8db481fa3557ffc0052e37a655a90f95ea8396534f3121c54273e4c3e8）；claim50-root-verification.json。

---

Claim49 實際進度 — 2026-11-14T11:39:52.416Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 eMemory 公報 US6787419B2（index-batch11 來源）、US7433243B2（index-batch19 來源）與 Crossbar 公報 US8599601B2（index-batch21 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 217 增為 220；沒有新增公報或 metadata 紀錄。其餘 163 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim48 提交（3f22461）後的 R 為基準產生，隔離候選以 Claim48 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim48 的實際收據與交付紀錄）。AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、每張圖頁與圖式簡單說明頁各一次（共 18 次，皆為 attempt-1 完成；agy.exe 沿用 Claim48 重新釘選的版本）。文字審查依主控 2026-11-14 指示用 Claude API（Anthropic，與作者同供應商、隔離上下文），共 14 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型；超過輸入上限的 specfig 封包依主控 2026-11-14 規則拆為 specfig-a／-b，兩份都須 Required 0。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim49-root-check/provenance-statements-v4-20261114.json）；只對 AGY 讀值主張獨立觀察，API 讀值不主張。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 217 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim49-20261114T113944Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：三案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對。三案的 AGY 原圖轉寫都與 root 逐字元一致；第 4 輪 API（OpenAI）轉寫在 US6787419B2 逐字元一致，US7433243B2 只差一處（把印成上標的序數字尾「st」寫成 Unicode 上標字母），US8599601B2 只在空白處不同（保留印刷換行），root 看原頁確認並記錄註記。圖 1–3 與圖式簡單說明共 15 頁，每頁有一次 AGY 讀圖與第 4／5／6 輪既有 API 讀圖，root 與兩者比對；差異 root 都回原頁放大重看後維持自己的讀法：AGY 把 US8599601B2 PDF15 第 1 圖條目的「according an embodiment」寫成「according to an embodiment」；API 讀不出 US8599601B2 第 2 圖的 Veth 下標，並把 US7433243B2 印成「FIG. IF」的條目寫成「FIG. 1F」（該頁的 API 簡單說明觀察因此不列為影像觀察）。兩張第 6 輪簡單說明影像的尺寸與 root 讀取的渲染不同，同樣保留於紀錄但不列為影像觀察。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍；US6787419B2 的圖 1–3 為先前技術圖。

文字審查：r1 七份與 r2 七份全部 Required 0（r2 三案內容與 r1 相同，因定稿模板要求最終版本為 r2 至 r4）；Optional 依停止規則只修會讓紀錄失實的，兩輪都沒有需要修改的。送出前四次隔離審查的意見都已處置，其中更正 root 一處誤讀（US8599601B2 請求項 1 前言為「a resistive memory device」），也撤回一項會拿掉 root 說明書摘要的封包精簡規則。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US6787419B2 請求項 8 印「suicide layer」，US7433243B2 請求項 1 印「the voltage that allowing」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-14 指示，以 3f22461 為基準，從待辦池 B1 群取 Claim48 工具能處理的三案（既有第 4 輪 Claim 1 與第 4／5／6 輪圖及簡單說明讀值），不新增讀圖請求。另有 10 案只有第 5 輪 Claim 1 與第 6 輪圖及簡單說明讀值；主控決定 Claim49 維持三案，Claim50 起從這 10 案每批約 5 案進行。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim49-apply-receipt.json（SHA256 50a96f5b232894529ec5ffef404e17afb8abfe4979efea4dc69abf26ecaa1708）；claim49-post-apply-check.json（SHA256 c9fb2ddd8d5f364e61b1f78114b2f9fd641d20162d2bf4a6a3193722061ff328）；claim-review-batch49/local-test-receipt.json（SHA256 9ece95996a78d8f407ebd4d372ab28975d4263e93cacf96eaf1d2c68cf221792）；claim-review-batch49/manifest.json（SHA256 66563eb0997860d439880ab9fbd1f716213356b910604a942faae8b4ed2a88f3）；claim49-integration/candidate/apply-manifest.json（SHA256 4502466a9600f589e20df73b7fb1faeb14ab5a8a79b72722c4c6208e4e19fe06）；claim49-root-verification.json。

---

Claim48 實際進度 — 2026-11-14T09:04:55.912Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US7176505B2（index-batch08 來源）、US7288961B2、US7288970B2（index-batch09 來源）、US7394687B2 與 US7419845B2（index-batch17 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 212 增為 217；沒有新增公報或 metadata 紀錄。其餘 166 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim47 提交（441d766）後的 R 為基準產生，隔離候選以 Claim47 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim47 的實際收據與交付紀錄）。AGY gemini-4-hydrogen-high 為第二觀察者：每案 Claim 1 一次、每張圖頁與圖式簡單說明頁各一次（共 27 次，皆為 attempt-1 完成）；agy.exe 在執行期間自動更新，先完成的兩次在原釘選版本上執行，其餘依常設規則重新釘選並先單獨檢查首跑後執行。文字審查依主控 2026-11-14 指示改用 Claude API（Anthropic，與作者同供應商、隔離上下文），共 28 次請求；結案閘門為 bounded-review API 結案審查，以 review-providers.json 的允許清單與審查帳冊核對輪次、供應商與模型；超過輸入上限的 specfig 封包依主控 2026-11-14 規則拆為 specfig-a／-b，兩份都須 Required 0。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim48-root-check/provenance-statements-v4-20261114.json）；只對 AGY 讀值主張獨立觀察，API 讀值不主張。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 212 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim48-20261114T090447Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：五案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對。五案的 AGY 原圖轉寫都與 root 逐字元一致；第 4 輪 API（OpenAI）轉寫在四案逐字元一致，US7288961B2 的 API 只在空白處不同（把元件結尾的「and」單獨成行），root 看原頁確認是同一元素的換行續行並記錄註記。圖 1–3 與圖式簡單說明共 22 頁，每頁有一次 AGY 讀圖與第 5 輪 API 讀圖，root 與兩者比對。AGY 與 API 讀圖在 US7288961B2 的 PDF 第 2、3 頁與 US7394687B2 的 PDF 第 5 頁有差異（標籤後的括號註記、以括號表示圈與框、把狀態記號 0 列為標號、圖表刻度值與大小寫），root 回原頁放大重看後維持自己的讀法。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍；US7394687B2 的圖 1–3 為先前技術圖表，其說明段落位於背景段落。

文字審查：r1 共 4 條 Required，全部採用，另採用 3 條 Optional；r2 涵蓋五案（三案內容與 r1 相同），2 條 Required 全部採用，另採用 1 條 Optional；US7288961B2、US7288970B2、US7419845B2 於 r2 各部分 Required 皆為 0。r3 只含 US7176505B2 與 US7394687B2：US7394687B2 Required 0；US7176505B2 的 2 條 Required 與 1 條 Optional 採用後出 r4，Required 0。依停止規則只修會讓紀錄不實的意見。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US7176505B2 請求項 17 印「at least one of die first and」，US7419845B2 請求項 1 末段印單數「the first support structure」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-14 指示，以 441d766 為基準從待辦池 B1 群取約 5 案，只用既有的 API 讀值、不新增讀圖請求。US7543211B2 只印圖 1、2，整合閘門需要三個圖對齊，依 Claim41 前例擱置，由 US7419845B2 遞補；US7304357B2 的第 5 輪圖頁只部分涵蓋第 1 圖，留待之後決定。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim48-apply-receipt.json（SHA256 779dcd236e97af555d1e58128cdfdfaf60dce9c7465393675a2b78ec3ad0e78f）；claim48-post-apply-check.json（SHA256 50a4dd0c86f4379f2ffd7e5e5d475b25e6fd61489abc13b978ea480b04df3074）；claim-review-batch48/local-test-receipt.json（SHA256 d24b01efa711b68bd0e12319ff76f73a256d44ed55e1d29ff51daf78c75981d3）；claim-review-batch48/manifest.json（SHA256 b37e4b672c6eb1983bc76b4b195aed8fdf8a3c15651598ffbed62375887c0827）；claim48-integration/candidate/apply-manifest.json（SHA256 990711d6ffae9592bbd6c5dd8202a406282dbd9b81ed1a7ef3b524b48352b5af）；claim48-root-verification.json。

---

Claim47 實際進度 — 2026-11-14T06:58:48.851Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US7294877B2、US7330709B2、US7335528B2、US7339401B2（index-batch10 來源）與 Everspin 公報 US8184476B2（index-batch03 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 207 增為 212；沒有新增公報或 metadata 紀錄。其餘 171 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim46 提交（07454f6）後的 R 為基準產生，隔離候選以 Claim46 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim46 的實際收據與交付紀錄）。依 專案擁有者 2026-11-14「換用agy hydrogen」，AGY 改用 gemini-4-hydrogen-high：每案 Claim 1 一次、每張圖頁與圖式簡單說明頁各一次（共 27 次，皆為 attempt-1 完成）作為第二觀察者，文字審查也由 AGY hydrogen 擔任（跨供應商）。結案閘門改回 AGY 審查，並以 review-providers.json 的允許清單核對輪次與審查收據實際記錄的模型；定稿閘門也以同一清單核對每次 AGY 讀圖收據的模型。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA 產生（任務工作區 claim47-root-check/provenance-statements-v4-20261114.json）；只對 AGY 讀值主張獨立觀察，API 讀值不主張。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 207 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim47-20261114T065829Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：五案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對。五案的 AGY 原圖轉寫都與 root 逐字元一致；第 4 輪 API（OpenAI）轉寫在三案逐字元一致，US7330709B2 的 API 多寫了原頁沒有的「with」，US8184476B2 的 API 在 root 讀為冒號處寫成「[; or :]」（第 8 輪 API 標點檢查也讀為冒號），兩案都以原頁為準並記錄 root 註記。US7339401B2 的 Claim 1 跨 PDF 第 19 與第 20 頁，分兩段記錄。圖 1–3 與圖式簡單說明共 22 頁，每頁有一次 AGY 讀圖，其中 21 頁另有第 5 輪 API 讀圖；root 與兩者比對。AGY 讀圖在 US7294877B2 的 PDF 第 4、5、6 頁有差異，API 讀圖在 US7294877B2 第 6 頁與 US7339401B2 第 6 頁有差異（括號註記、連字號與破折號、大小寫、標號歸屬），root 回原頁放大重看後維持自己的讀法。US8184476B2 圖式簡單說明第 7 頁的第 6 輪 API 輸出來自另一種解析度的轉檔，未作為讀圖觀察者，該頁以 AGY 與 root 為準。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。

文字審查：r1 與 r2 為 AGY gemini-4-hydrogen-high（跨供應商）審查。r1 共 8 條 Required，採用 7 條；未採用的 1 條是 r1 封包把 root 的圖頁註記整段標為「Uncertain」所致，r2 封包已更正標籤。另採用 9 條 Optional。r2 五案 Required 皆為 0。依停止規則，只修會讓紀錄不實的意見：US7330709B2 的第 3 圖說明把 FIGS. 3A'–3C' 也算進 FIGS. 3A-C 的條目，另出 r3，Required 0；US7339401B2 的第 2 圖說明有相同寫法（由隔離審查發現），另出 r3，AGY 再指出第 2A 圖箭號的描述沒有 root 紀錄依據（2 條 Required，皆採用），改為 r4，Required 0。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US7330709B2 請求項 1 第三、四要件印「in electrical communication a high reference voltage」沒有「with」；US8184476B2 請求項 1 第二要件以冒號結尾，且未先引入「first memory cell」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-13 決定，以 07454f6 為基準從待辦池 B1 群取約 5 案，只用既有的 API 讀值、不新增讀圖請求（2026-11-14 澄清：任何一輪的既有讀值都算，紀錄寫明實際輪次）；US8184476B2 依主控 2026-11-13 的放行納入。US7304357B2 的第 5 輪圖頁只部分涵蓋第 1 圖，留待之後決定。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim47-apply-receipt.json（SHA256 f06159b99cced3c66c700af1610a472f1b263244ba950897396bcd457fad3f40）；claim47-post-apply-check.json（SHA256 62b4b1ebd310342fde43ceec57ef410850dd385035d173493dd20bb8f2c387d3）；claim-review-batch47/local-test-receipt.json（SHA256 ff545cddb256309c2e92fba4989b49fb69e8cabab269cc2e82e6930ffd5c3615）；claim-review-batch47/manifest.json（SHA256 0a9fc1820f20e2a4d14e1e67601b922fb35d9a2c611440f1dabc48e2ade3b056）；claim47-integration/candidate/apply-manifest.json（SHA256 16c36b36ce34986b08886523cd0f5cd314b7d4af29ae2983e2a714c2e19a134b）；claim47-root-verification.json。

---

Claim46 實際進度 — 2026-11-13T14:56:51.779Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US7056758B2、US7112464B2、US7138832B2（index-batch07 來源）與 US7298016B2、US7329931B2（index-batch10 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 202 增為 207；沒有新增公報或 metadata 紀錄。其餘 176 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim45 提交（2eaee13）後的 R 為基準產生，隔離候選以 Claim45 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim45 的實際收據與交付紀錄）。本批因 AGY 配額用盡改用 API：AGY 只有 US7056758B2 與 US7112464B2 的 Claim 1 轉寫完成，其餘 AGY 執行在配額錯誤時失敗、被中止或未啟動，attempt-2 也未執行，沒有可用的 AGY 輸出；選案與定稿閘門接受「API 加 root」，逐字比對與差異規則不變。文字審查改為 bounded-review API 審查，每案每輪分 claims 與 specfig 兩部分；選案與定稿閘門檢查每筆審查結果、候選與套用閘門檢查結案結果：provider 與 model 都須在允許清單內，並與審查帳冊的同一筆請求相符。選案閘門新增一項檢查：root 列為不確定的標號次數，定稿草稿兩語都須寫明不確定。定稿閘門新增一條零必改審查的認定方式：定稿與先前版本位元組相同時，先前一輪兩部分 Required 皆為空、未審路徑恰為四個來源欄位（url、pdfSHA256、date、dateKind），且閘門對 R 的來源紀錄實際比對這四個欄位通過，也算零必改審查（US7138832B2 依此放行，依據寫在定稿紀錄）。各案的時序、歸屬與觀察者說明由產生器依 root 讀取紀錄的寫入時間、各輸出的接收時間與 SHA、曝光紀錄產生（任務工作區 claim46-root-check/provenance-statements-20261113.json）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 202 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim46-20261113T145639Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：五案的 Claim 1 都由 root 讀原頁並與觀察者逐字比對。US7056758B2 與 US7112464B2 的第 4 輪 API（OpenAI）與 AGY（Gemini）原圖轉寫都與 root 逐字元一致；US7138832B2、US7298016B2、US7329931B2 未用 AGY，以第 4 輪 API 原圖轉寫作為獨立觀察者，US7138832B2 與 US7329931B2 逐字元一致，US7298016B2 只在換行處不同，root 回原頁確認後記錄註記。圖 1–3 與圖式簡單說明由第 5 輪 API 讀圖、root 比對：17 張圖頁中 16 張一致，US7138832B2 第 2A 圖的粗體「2'」API 讀成「2″」，root 回原頁放大重看後維持「2'」。依產生的時序紀錄，US7056758B2 的三條圖式簡單說明沒有獨立於所印出 API 輸出的觀察者；US7298016B2 三條同措辭條目的開頭也出現在印出文字中，但不是來自其本案輸出檔，紀錄為無法證明獨立於印出內容。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。

文字審查：r1 與 r2 為 OpenAI API（跨供應商）審查。r1 共 17 條 Required（多為 root 列為不確定的標號次數被寫成確定、root 紀錄沒有的位置描述，以及附屬項遺漏的限制），全部採用，另採用 2 條 Optional；r2 五案兩部分 Required 皆為 0。US7329931B2 的 r2 圖頁說明仍有 6 處把不確定次數寫成確定（r2 審查沒有指出，由隔離審查發現），因此另出 r3，由 Anthropic API（同供應商、隔離上下文）審查，兩部分 Required 0（5 條 Optional 不採用）。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。印刷原文依原樣記錄（例如 US7056758B2 請求項 1 稱「the substrate」而前文未引入；US7112464B2 請求項 1 先提供「sacrificial material」再稱「the sacrificial layer」；US7298016B2 請求項 1 第二要件沒有冠詞；US7329931B2 請求項 3 印「retail channel formation non-volatilely」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-12 決定，從待辦池 B1 群每批約 5 案，選案判準不變；本批取 index-batch07 與 index-batch10 的 Nantero 五案。US7112493B2 在讀取前擱置（186 頁、第 4 輪 API 沒有它的權利項頁、權利項頁沒有文字層）；US7161218B2 在 root 讀權利項頁後擱置（只有 1 項權利項，另有更正證書）。五案都不在 10 筆權利項來源 PDF 雜湊不符的 legacy 名單內。US8184476B2 不在本批（主控 2026-11-13 已同意排入之後的批次）；Nantero 里程碑的 US8125824B1 與 US9768388B2 未動。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim46-apply-receipt.json（SHA256 c53dd6698db8cbf09010aad43121c1f92b0cb34d23ed437e784b533d4785f331）；claim46-post-apply-check.json（SHA256 9fd70e6e3bd9b526eaeda3792330b4cdc3d88124fa32bd117306bc21fb9d67ab）；claim-review-batch46/local-test-receipt.json（SHA256 14d6697c5b46e87cddc70de1f1846e135f50d9182dd260881eed90d0d4ea21fc）；claim-review-batch46/manifest.json（SHA256 313c48578b60eb2b1d9de531a0b3b4b236c19172ef5c46326c03239fa5840ad0）；claim46-integration/candidate/apply-manifest.json（SHA256 64f2b2edcb152eb257898a6b9c1ba2096ffebbd3b51d16bc68952290443712fd）；claim46-root-verification.json。

---

Claim45 實際進度 — 2026-11-12T22:30:45.746Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US6979590B2、US6990009B2、US6995046B2、US7045421B2（pretriage08 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 198 增為 202；沒有新增公報或 metadata 紀錄。其餘 181 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim44 提交（5266d5b）後的 R 為基準產生。隔離候選以 Claim43 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數；基準改為 Claim44 的實際收據與交付紀錄），沿用 Claim44 的兩項規則（gate 3 用固定 legacy 數為 462 的檢查器；定稿閘門對 AGY 圖頁「已記錄差異」只在表頭一致、且每個差異都附 root 回原頁重看紀錄時放行，本批再依 Claim44 隔離審查延到本批的兩項建議收緊：重新計算數字標號是否相等、root 重看紀錄須為非空字串），另有一處新變更：來源契約與選案腳本在第 4 輪的 pages 或 pages-extra10 資料夾找權利項頁圖（US7045421B2 在後者）。圖頁比對程式另接受「Figure N」圖說與撇號子圖（如第 2A' 圖）。衍生腳本使用前送唯讀隔離審查（同供應商子代理）：第一次 Required 2，查證成立——gate 計畫的 builder 出處誤寫為 Claim44（已改正並只重新衍生該支腳本），以及 US6990009B2 三方紀錄的 origin 欄固定句誤稱 API 一致（紀錄不可改寫，另寫勘誤紀錄）；另採納 6 項 Optional（文件步驟遇未填標記即停止、帳冊補述變更、核准腳本核對 API 用語、改釘時間改用 UTC 等），3 項未採納；第二次只審修正部分，Required 0，採納 4 項 Optional（填寫工具固定審查過的雜湊並拒絕會被程式解讀的字元、交付紀錄納入勘誤）。選案腳本第一次執行在 US7045421B2 停下（同一個 pages-extra10 根因），已寫出的前三案檔案原封移到 superseded 資料夾後重跑。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 198 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim45-20261112T223030Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 先自讀原頁再比對。US6979590B2 的第 4 輪 API（OpenAI）與 AGY（Gemini）原圖轉寫都與 root 逐字元一致。US6990009B2（Claim 1 跨 PDF 第 18–19 頁）的 AGY 轉寫與 root 逐字元一致；第 4 輪 API 把原印的「charnel」讀成「channel」，root 回原頁放大確認原印為「charnel」並記錄註記（該三方紀錄的 origin 欄沿用固定句，誤稱 API 也一致，已另寫勘誤紀錄更正）。US6995046B2 與 US7045421B2 的 AGY 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API 原圖轉寫作為獨立觀察者，均與 root 逐字元一致。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 共 12 張圖頁（US6990009B2 的第 1A–3C 圖印在 3 張圖頁上），由第 4 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同四案的圖式簡單說明頁共 16 次）讀取；root 先記下自己的讀法再逐頁比對。AGY 的 16 頁全部與 root 一致；API 有三處差異，都在 US6990009B2，經 root 回原頁放大重看後維持 root 讀法：第 1A 圖的間隙標號「G102」API 讀成「102」，第 3B、3C 圖的「GND (0)」API 把「GND」拆成單獨標號。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。r1 送審前，root 兩度在審查開始前重建草稿：刪去一處錯誤敘述（第 1D 圖狀態於第 6 欄續述，草稿原誤寫標號 126 未見於段落），並比照 Claim44 r1 的處置把原文用字註記移出 Claim 1 摘要與限制條件。r1：四案 Required 0；Optional 6，採納 2 項（US6990009B2 說明書邊界補上輸出電極 113a、b 以絕緣材料 119 隔開；US6995046B2 中文摘要刪去原文沒有的「以及」），其餘 4 項為格式偏好未採納。r2 覆核四案 Required 0（US6990009B2 一項 Optional 建議在中文限制條件內加註原印字，與把原文用字註記移到依附項邊界欄的做法相反，未採納），以 r2 定稿。印刷原文依原樣記錄（例如 US6990009B2 請求項 1 印「a nanotube charnel element」；US6979590B2 請求項 1 稱「the nanotube ribbon」而前文未引入、請求項 7 印「wherein the electrical has a longitudinal axis」；US7045421B2 請求項 1 印「suspending defined pattern」）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-12 決定，從待辦池 B1 群（eligible 為 true 並有 metadataInput 的合格紀錄存在其他檔名的 review 檔）每批約 5 案，不改 gate；本批取 index-nantero-pretriage08-independent-review.json 的四案。同一來源的 US6982903B2（184 頁）其說明書與權利項頁沒有文字層，第 4 輪 API 也沒有它的權利項頁，在任何 root 讀取或 AGY 執行前擱置，留在待辦池。四案都不在 10 筆權利項來源 PDF 雜湊不符的 legacy 名單內。US8184476B2 仍等主控第 8 輪 API 結果；Nantero 里程碑的 US8125824B1 與 US9768388B2 未動。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim45-apply-receipt.json（SHA256 49a2dff7d83ffb669ea1c72ce5b2ebda9620b54d800d9b1189c696c599d57d8b）；claim45-post-apply-check.json（SHA256 9dd57a9073ec6e24c0ab02ca815a4a27e547159f7ebe3a73f342233754bb663c）；claim-review-batch45/local-test-receipt.json（SHA256 c2daf43227c1222f85c2b2479841bf4b56e879de700bbfa3b83cbb82ac5d4706）；claim-review-batch45/manifest.json（SHA256 27988d641373cd2d2fec53728331ee74cff48b3702425c9c61964747f3cead2c）；claim45-integration/candidate/apply-manifest.json（SHA256 c8517b92ac23fa7a64b7509cde08f5e57592c27125478b0d47e91bea08cefec6）；claim45-root-verification.json。

---

Claim44 實際進度 — 2026-11-12T20:56:08.236Z

隔離工作庫有 845 筆唯一公報：462 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US6574130B2、US6784028B2、US6836424B2、US6942921B2（index-batch02 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 194 增為 198；沒有新增公報或 metadata 紀錄。其餘 185 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Legacy477 提交（4c95ef9）後的 R 為基準產生。隔離候選以 Claim43 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與計數），另有四處變更：一、基準改為 Legacy477，其套用收據沒有列 verified-publications.json，也沒有交付紀錄，改由已固定的 Legacy477 文件收據綁定實際收據、postcheck 與三份資料檔；二、guard 另核對 Claim43 套用收據中 Legacy477 未改寫的檔案；三、gate 3 改用固定 legacy 數為 462 的檢查器；四、定稿閘門對 AGY 圖頁「已記錄差異」只在表頭一致、且每個差異都附 root 回原頁重看紀錄時放行。衍生腳本使用前送唯讀隔離審查（同供應商子代理）：第一次 Required 1（文件步驟把收據時間戳的前 10 字元當日期，會在正確狀態下中止），查證成立並修正，另採納 3 項 Optional（README 首行保留 Legacy477 的說明、修正規格說明文字、AGY 圖頁差異規則加上單頁條件）；第二次只審修正部分，Required 0。第一次實際使用時，prepare-assembly 也因未從 Legacy477 文件收據取 verified-publications 的雜湊而在寫入前停下（同一根因，前兩次審查未抓到），修正後第三次審查 Required 0。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 194 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim44-20261112T205543Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 先自讀原頁再比對。US6784028B2、US6836424B2、US6942921B2（Claim 1 跨 PDF 第 38–39 頁）的第 4 輪 API（OpenAI）與 AGY（Gemini）原圖轉寫都與 root 逐字元一致。US6574130B2 的 AGY 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API 原圖轉寫作為獨立觀察者，與 root 逐字元一致。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 共 12 張圖頁（四案各三張），由第 4 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同四案的圖式簡單說明頁共 16 次）讀取；root 先記下自己的讀法再逐頁比對，頁首、圖說、數字標號、印刷文字與簡單說明條目除三處外全部一致。三處差異經 root 回原頁放大重看後維持 root 讀法：US6574130B2 與 US6836424B2 的圖 3a 比例尺文字「500 nm」API 未報出；US6574130B2 圖 2A 圖說的 I 斷墨，AGY 讀成「FiG. 2A」。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。r1：US6836424B2 Required 4（請求項 13 的「cell」中文漏譯；Claim 1 摘要與限制條件內的原文用字註記移到依附項邊界欄），經查證成立並修正，Optional 2（格式偏好）未採納；其他三案 Required 0、Optional 0。r2 覆核四案均為 Required 0、Optional 0，以 r2 定稿。印刷原文依原樣記錄（例如 US6836424B2 請求項 1 印「for providing addressing the memory cell circuit」；US6784028B2 請求項 34 印「The method of 33」、請求項 45 逐字重複請求項 1；三件同族說明書稱電極「206」而第 2A–2B 圖未標示）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-12 決定，從待辦池 B1 群（eligible 為 true 並有 metadataInput 的合格紀錄存在其他檔名的 review 檔）每批約 5 案，不改 gate；本批取 index-batch02-nantero-independent-review.json 的四案。原本先選 index-batch18 SST 四案，但其圖 1–3 是極密的電路圖，三方逐一比對標號成本過高，在任何 root 讀取或 AGY 執行前改選，SST 案件留在待辦池。本批 AGY 執行期間 agy.exe 自動更新，新版簽章有效且簽署者為 Google LLC，依主控規則重新固定尚未呼叫 AGY 的執行器，新版首批執行檢查無異常。US8184476B2 仍等主控第 8 輪 API 結果；Nantero 里程碑的 US8125824B1 與 US9768388B2 未動。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim44-apply-receipt.json（SHA256 84f723cb379951314d7edb037ebc398bbcf30d69fd88e0a6ce9270311b5a7649）；claim44-post-apply-check.json（SHA256 2cfa555ba87be7b853d5dfbbd3f1a6e1779dec9100385fa98fa38fda988de96c）；claim-review-batch44/local-test-receipt.json（SHA256 de6871743cd068b6e2ca6b27259d84118569fff4fee11d238e3ca352530fc75e）；claim-review-batch44/manifest.json（SHA256 e28f627479d201cad036f716d3ec084433b9aa922cecbd218440ec43547841d4）；claim44-integration/candidate/apply-manifest.json（SHA256 5d09ef251a678c8e20984587453387a3074fff55dd834cc0b52bc59f0662b93f）；claim44-root-verification.json。

---

Legacy477 實際進度 — 2026-11-12T16:11:38.466Z

隔離工作庫的唯一公報由 860 筆變為 845 筆：462 筆 legacy 與 383 筆 source-reviewed metadata；383 筆中有 194 筆 Claim 1 review，與前一檢查點相同。本批依 專案擁有者 2026-11-12 核准（「照建議落地 請使用API流量」，經主控轉達）落地 477 筆 legacy 的公報首頁核對結果。321 筆依首頁更正題名、發明人、公告日、優先權日、受讓人／身分與 PDF 來源日期（中英一致），並加上申請號、申請日、種類碼、印載題名、首頁來源（含 PDF SHA-256）與首頁核對紀錄；舊敘述欄位與 recordStatus 不變，未升級為 source-verified。首頁受讓人為他廠的 15 筆（Nantero 9、Everspin 5、NSCore 1）移到既有 candidateRecords 隔離，保留原紀錄、首頁證據與理由；候選帳冊加 15 筆「已查錯配／無法支持原歸屬」，候選由 396 筆增為 411 筆。首頁未印載的 94 個顯示值改為空值：69 個優先權日，以及上峰（Attopsemi）25 筆的受讓人（身分改為發明人、首頁未印受讓人）。缺原件的 141 筆、383 筆 source-verified 與 194 筆 Claim review 都不變。

契約變更（主控 2026-11-12 選 A）：R 的驗證器原本要求 legacy 紀錄的優先權日與受讓人必填，身分只能是受讓人或申請人。本批修改 scripts/nvm-vendor-patent-maps-ui.mjs 三處：一、legacy 紀錄有綁定首頁 PDF SHA 的首頁核對紀錄、且核對欄位含優先權日時，優先權日可為空；二、受讓人只有在身分為發明人且首頁未印受讓人時可為空，判斷沿用 source-verified 的 validatePublicationIdentity；三、卡片與 Markdown 遇空值顯示「首頁未印載」（英文 Not printed on the front page），不印出 null。沒有首頁核對紀錄的 legacy 紀錄照舊必填，source-verified 規則不變。變更集附的 sourceIntegrity 沒有寫入：這個欄位在 legacy 案卷代表整份敘述是依這份 PDF 判讀，與實情不符（敘述判讀日 2026-10-15 早於 PDF 抓取日）；PDF SHA 保留在 frontPageSource 與 metadataReview，主控同意。

驗證：gate 1（三個輸入綁定測試）、gate 2（候選建置與七個指定專利產物）、受影響的驗證器測試（四個，含 R 專利地圖驗證腳本的匯出檢查）與 gate 3（實際套用後 postcheck）各執行一次並通過。新程式使用前送三次唯讀隔離審查（同供應商子代理）：第一次的 2 項 Required 經查證成立並修正（驗證器測試照搬 R 已過時的匯出檢查會中斷；guard 沒把套用的位元組綁到 gate 2 的實際輸出與實際執行的測試版本），另採納 5 項 Optional；第二次的 1 項 Required 成立並修正（英文整份無中文檢查與既有同族拓樸的中文標籤衝突，改為逐筆 legacy 區塊檢查）；第三次 Required 0。 Root 以任務工作區備份 `integration-backups/legacy477-20261112T161129Z` 套用候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

偏差與未驗：US8830720B2 首頁把發明人印在受讓人欄，身分維持受讓人（變更集原提議改為發明人）。有 10 筆的 R 權利項來源 PDF 雜湊與同一網址的實際 PDF 不同，本批未修，列為未驗。自有非 NVM 48 筆與待決 4 筆（受讓人印為 KLP International）只更正首頁欄位，不改分類；首頁未寫記憶體種類的 22 筆未另處理；舊敘述欄位未依首頁重審。69 筆優先權日改為空值後不列入優先權日時間軸。candidate-adjudication-public.json 是原 396 筆候選的歷史快照，本批未更新。Nantero 里程碑的代表專利仍列 US8125824B1 與 US9768388B2（本批已移到他廠候選），屬範圍外的敘述欄位，未修改，待後續決定。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：legacy477-apply-receipt.json（SHA256 8a256b6226f0290d3a39a70706b46ec5bcded7b1609a46059734f1064e4d45d5）；legacy477-post-apply-check.json（SHA256 338783615ff97d96e748c052a177140b959020b10e05facce4f6f942e38f4e06）；legacy477-integration/candidate/apply-manifest.json（SHA256 4d75722474982cdc8866a067f439e7ae0097ccc20ea4eb5e26775583886e1bd0）；legacy477-integration/guard-inputs.json（SHA256 b9124638d865097fe8b4110b325917a94665e0ead8ac8e15d7fa7bcc078fc433）；legacy477-root-verification.json。

---

Claim43 實際進度 — 2026-11-12T12:07:41.958Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Everspin 公報 US8790935B1、US8877522B2、US9019794B2、US9023219B2（index-batch03 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 190 增為 194；沒有新增公報或 metadata 紀錄。其餘 189 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim42 提交（b319250）後的 R 為基準產生。隔離候選以 Claim42 實際套用的 builder 與流程腳本衍生（改案號、批次名稱、計數與 Claim42 基準收據，Claim 1 依案件走 AGY 或 API 綁定）。衍生腳本使用前送兩次唯讀隔離審查（同供應商子代理）：第一次的 2 項 Required 經 root 查證成立（圖頁比對多了「illustrates」動詞與子集頁面規則、請求項頁比對略過沒有第 4 輪圖檔的頁面），以嚴格重查紀錄限定到具名案件與頁面，並把「需 root 註記」改為註記須寫明空白差異；第二次 Required 0。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 190 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim43-20261112T120731Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：四案的 Claim 1 都由 root 先自讀原頁再比對。US8790935B1、US9023219B2 的第 4 輪 API（OpenAI）與 AGY（Gemini）原圖轉寫都與 root 逐字元一致；US8877522B2 的 API 轉寫逐字元一致，AGY 轉寫只在第四要件折行的「and」前多一個換行，字詞與標點全同，root 依原頁加註。本批起 AGY 分支接受「只差空白、且 root 註記寫明」的情形，與 API 分支自 Claim39 起的規則相同；這項規則延伸經上述兩次隔離審查。US9019794B2 的 AGY 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API 原圖轉寫作為獨立觀察者，與 root 逐字元一致。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 共 6 張圖頁（三案各一張含圖 1–3 的圖紙，US9019794B2 三張橫印方塊圖），由第 5 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同四案的圖式簡單說明頁共 10 次）讀取；root 先記下自己的讀法再逐頁比對，頁首、圖說、數字標號（含 102(0) 等帶索引標號）、印刷文字（小型大寫字母不比大小寫）與簡單說明條目全部一致。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。r1：四案 Required 0；US8790935B1 Optional 1（英文格式偏好，未採納）；US9019794B2 Optional 2（中英各一：第 2 圖 Vref 方塊標為 126 屬圖面觀察，自說明書邊界欄移到圖註），採納。r2 覆核四案均為 Required 0、Optional 0，以 r2 定稿。印刷原文依原樣記錄（US8790935B1 與 US8877522B2 說明書的「about the same dimensions as the recess 114」與「MVia 102」；US9019794B2 第 2 圖 Vref 方塊印「126」、請求項 10 印「switch coupled the global bias system」；US9023219B2 請求項 19 重複「depositing the first metal material layer comprises」等）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-12 決定，從待辦池 B1 群（eligible 為 true 並有 metadataInput 的合格紀錄存在其他檔名的 review 檔）中，取第 4 輪 API Claim 1 與圖式結果都齊的 57 案，每批約 5 案，不改任何 gate；本批取 index-batch03-everspin-independent-review.json 中的四案。同檔的 US8184476B2 也完成 root、API 與 AGY 讀取，但其 Claim 1 一處標點（root 放大確認為冒號，AGY 讀成分號，API 標示無法分辨）沒有任何觀察者與 root 完全一致，依現行規則擱置、待主控決定，未寫入 R。US7543211B2 缺第 3 圖，仍擱置。A 群（A1／A2／A3）的條件修補已完成隔離審查（Required 0），尚未套用到任何批次；US8513636B2、USRE46335E1 兩案另列未處理。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim43-apply-receipt.json（SHA256 6602bc5101e585aa1c1014b2e37e2827cd469950e1ddf95e3ef915bb4f130c8e）；claim43-post-apply-check.json（SHA256 199c3ffbf0f55903c7f3fa41a70cad7c0dbad424dabbbc444d615f3c1325888d）；claim-review-batch43/local-test-receipt.json（SHA256 58fdb4cd85c0159740779e5a86275ef2698c9913f60815a8918891a943a6c319）；claim-review-batch43/manifest.json（SHA256 1c59c749ae01cc85c661cb5e54168b16ba8f091ed2c89cba2ec8b6118c574e28）；claim43-integration/candidate/apply-manifest.json（SHA256 b4609a4ab5baac6a548327a62f22a1c130396cd1389d24da6f53f96c890e66d9）；claim43-root-verification.json。

---

Claim42 實際進度 — 2026-11-12T10:41:28.782Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 eMemory 公報 US6518126B2、US6580641B2、US6677198B2、US6728137B1、US6775189B2（index-batch11 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 185 增為 190；沒有新增公報或 metadata 紀錄。其餘 193 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim41 提交（55e0bcd）後的 R 為基準產生。隔離候選以 Claim40 實際套用的 builder 與流程腳本衍生（Claim41 也由同一組範本衍生；改案號、批次名稱、計數與 Claim41 基準收據，Claim 1 依案件走 AGY 或 API 綁定）。Claim40 與 Claim41 的衍生腳本在本批衍生前送一次唯讀隔離審查（同供應商子代理），4 項 Required 經 root 查證成立：修正只放進 Claim42 版本（第二、三道 gate 結果與其輸入綁定、寫入前檢查新內容不含絕對路徑等），Claim41 已執行檔不改，錯誤另記 erratum。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 185 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim42-20261112T104113Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：五案的 Claim 1 都由 root 先自讀原頁再比對。US6518126B2、US6580641B2、US6677198B2、US6775189B2 的第 4 輪 API（OpenAI）與 AGY（Gemini）原圖轉寫都與 root 逐字元一致；US6728137B1 的 AGY 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API 原圖轉寫作為獨立觀察者，與 root 逐字元一致。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3（含 2A–2B、3A–3F、2A–2L 等子圖）共 32 張圖頁，由第 4／5 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同五份圖式簡單說明頁共 37 次）讀取；root 先記下自己的讀法再逐頁比對，頁首、圖說、數字標號、印刷文字與簡單說明條目全部一致。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。r1：四案 Required 0；US6677198B2 Optional 1（PDF 文字層把 npn 讀成 inpn，屬副本瑕疵，未採納）；US6728137B1 Required 2（草稿引用的第 1 圖圖說不在審查封包內），root 查證自身紀錄與兩個讀圖者都讀到「Fig. 1 Prior Art」，草稿不改，改在 r2 封包補上每張圖的印刷圖說；Optional 2，採納 1 項（英文限制條件改用 Claim 1 原句）。r2 覆核五案均為 Required 0；US6518126B2 有 3 項、US6775189B2 有 2 項 Optional（用語或細節偏好，審查者也認內容正確），均未採納，以 r2 定稿。印刷原文依原樣記錄（US6518126B2 與 US6580641B2 的「split-fate」與印作「154」的通道氧化層；US6677198B2 第 1 圖箭頭印「Ic」而說明書稱 IL 等）。第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依主控 2026-11-12 決定，從待辦池 B1 群（eligible 為 true 並有 metadataInput 的合格紀錄存在其他檔名的 review 檔）中，取第 4 輪 API Claim 1 與圖式結果都齊的 57 案，每批約 5 案，不改任何 gate；本批取 index-batch11-ememory-independent/review.json 中的五案。US7244985B2 仍待 available-figures 路徑；先前以 Claim42 名義為它做的準備已原封移到擱置資料夾，未寫入 R。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim42-apply-receipt.json（SHA256 380f6a4cdedae2bdff81cc5c02e4faf46cf73d04b662310df08067d6455b84c5）；claim42-post-apply-check.json（SHA256 ab065273e604ef5a618d39225e58a794695cf683745a2593ea573c3860f7ae02）；claim-review-batch42/local-test-receipt.json（SHA256 76e78d216e0f03f1e50ec0b3c45de53e435cc146e957f7c78a7dddc7e9a5f57d）；claim-review-batch42/manifest.json（SHA256 712faa6303f8c3a4af328ae34426a802606e2d0c375ad32edd003ba69877c732）；claim42-integration/candidate/apply-manifest.json（SHA256 0c2f813593f4f567729da15ea424be79a44cd8d132feb9fcc559d8c1d2a3b205）；claim42-root-verification.json。

---

Claim41 實際進度 — 2026-11-12T07:45:37.854Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Everspin 公報 US9691442B2（index-batch13 來源）加上一筆有界的 Claim 1 review，Claim review 數由 184 增為 185；沒有新增公報或 metadata 紀錄。其餘 198 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim40 提交（5b61a70）後的 R 為基準產生。隔離候選以 Claim40 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與 Claim40 基準收據，Claim 1 改走 API 綁定）；Claim40 腳本本身未另送隔離審查。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 184 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim41-20261112T074534Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍：US9691442B2 的 AGY Claim 1 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API（OpenAI）原圖轉寫作為獨立觀察者；root 先自讀原頁，與 API 逐字元一致（PDF 第 14 頁第 12 欄）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 5 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同圖式簡單說明頁）讀取，root 先記下自己的讀法再逐頁比對，圖號與數字標號全部一致；第 2 圖的 VREF 方塊依原文標為「126」，說明書則稱 Vref 226，以原文記錄。AGY 執行檔於 2026-11-12 由廠商自動更新，經確認簽章有效且簽署者為 Google LLC 後，依主控決定改釘新版，換版後第一次執行的工具事件與設定均無異常。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；AGY 文字審查未被過濾器擋下。r1：Required 1（中文摘要漏了「與該特定記憶庫相關之」，已採納），Optional 1（用語風格，為與既有紀錄一致未採納）；r2 覆核 Required 0、Optional 0，以 r2 定稿。第 1–3 圖以外的圖式未對齊；印刷原文依原樣記錄（第 4 欄第 25 行「the isolation switch 116」、第 7 欄第 67 行「memory banks 204(1)-(N)」等）。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依同一待辦規則（source-verified、尚無 Claim review，且有 eligible 為 true 的 builder payload 與第 4／5 輪 API 結果），目前只剩兩案符合：本案與 US7244985B2。後者只有第 1A–1C 圖，需走現行 integration gate 尚未支援的 available-figures 路徑，依主控指示暫留，與其餘待辦一併調查後再決定。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim41-apply-receipt.json（SHA256 bdc4c932ee5b036d447c31d4dce34d29ec1e190afc7ce12a2aa294878a084b28）；claim41-post-apply-check.json（SHA256 0124971178997e272d492cf6cc4ac0d10ee86489746133c7745a0d09462d59b5）；claim-review-batch41/local-test-receipt.json（SHA256 0aa9dd8570ccc39cba1181b019b783f741e5af221acf18169c0f3d1b2fced7d0）；claim-review-batch41/manifest.json（SHA256 3c6d05e6db76149d9ce7d8239e44a13e6bcdd89f92d5df24759561cbdb6627f0）；claim41-integration/candidate/apply-manifest.json（SHA256 d25699c24be8bc2eb21dd50eb406e9b303144ba81a53191dd29710c670d8b173）；claim41-root-verification.json。

---

Claim40 實際進度 — 2026-11-12T06:16:31.440Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Nantero 公報 US6955937B1、US6969651B1（lsi-nantero 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 182 增為 184；沒有新增公報或 metadata 紀錄。其餘 199 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。本批候選以 Claim39 提交（b8eb6c7）後的 R 為基準產生。隔離候選以 Claim39 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與 Claim39 基準收據，兩案都走 AGY 的 Claim 1 綁定）；Claim39 腳本本身未另送隔離審查。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 182 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim40-20261112T061628Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

兩案的接受範圍：US6955937B1、US6969651B1 的 AGY 自動 read_file 轉寫完成，與 root 先自讀的原頁讀法逐字一致；第 4 輪 API（OpenAI）轉寫在同一份三方紀錄中比對，也逐字一致。Claim 1 頁面：US6955937B1 PDF 第 15 頁（第 9–10 欄）、US6969651B1 第 12 頁（第 10 欄）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 4 輪 API 讀圖（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次一頁，連同圖式簡單說明頁）讀取；US6969651B1 PDF 第 3 頁的 AGY 讀圖因串流中斷失敗，該頁的 API 讀圖與 root 一致，依常規未重跑，只用 API 加 root。root 先記下自己的讀法再逐頁比對；US6969651B1 第 1B 圖的 API 讀圖把「103」讀成「105」，root 重看原圖確認印的是「103」，以原圖為準記錄。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；AGY 文字審查未被過濾器擋下。r1：US6955937B1 Required 2、Optional 3，US6969651B1 Optional 1，全部採納。r2 覆核：兩案 Required 0，以 r2 定稿；US6955937B1 的 2 項 Optional 因定稿輪且文字正確未採納。各案第 1–3 圖以外的圖式未對齊；印刷原文依原樣記錄（US6955937B1 請求項 8、16「comprises further comprises」等；US6969651B1 第 6 欄第 8 行「contact holes 122-128」等）。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：兩案為 lsi-nantero metadata 候選 builder payload 中的 Nantero 公報（eligible 皆為 true），第 4 輪 API 已有 Claim 1 與圖頁結果；與同時準備的 Claim39 不重疊。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim40-apply-receipt.json（SHA256 7c95e5b27575cd23ece5098b1169380dda48702abdb802eef6f1e0173c7b0990）；claim40-post-apply-check.json（SHA256 57f1bd1b48c1559c05d15748a0a2c4b0b5b08eb344e9c830b9e1bf020cb223d4）；claim-review-batch40/local-test-receipt.json（SHA256 59b980c2de6f80641252f0563b74f2ea1a3413856f540c974ec079e7662bfa77）；claim-review-batch40/manifest.json（SHA256 a61804814be18ae822e6dc8268389680bd799d9a63a64a4092c41d899ae6895e）；claim40-integration/candidate/apply-manifest.json（SHA256 d674f2f9708b38df23d6f9f69c4727f7817e5cd3187dd241e4896d211ff5703e）；claim40-root-verification.json。

---

Claim39 實際進度 — 2026-11-12T06:00:26.765Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Attopsemi 公報 US8576602B2、US8649203B2、US8760904B2、US8848423B2、US8854859B2（index-batch16 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 177 增為 182；沒有新增公報或 metadata 紀錄。其餘 201 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。寫入前，R 有一個非本流程的 commit 56413c1（只改中文地圖，860 筆變為 722 筆；英文地圖與衍生產物未同步）；依 專案擁有者 2026-11-12 決定以 aedd452 還原，內容回到 a71a0e6（860／383／177），本批候選以還原後的 R 為基準產生。隔離候選以 Claim38 實際套用的 builder 與流程腳本衍生（改案號、批次名稱與 Claim38 基準收據，並依案件分兩種 Claim 1 綁定）；Claim38 腳本本身未另送隔離審查。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 177 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim39-20261112T060013Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

五案的接受範圍：Claim 1 有兩種觀察方式。US8576602B2、US8848423B2 的 AGY 自動 read_file 轉寫完成，與 root 先自讀的原頁讀法逐字一致，第 4 輪 API（OpenAI）結果在同一份三方紀錄中比對；US8848423B2 的 API 轉寫漏了一個「on」，以原圖為準記錄。US8649203B2、US8760904B2、US8854859B2 的 AGY Claim 1 轉寫被 Gemini 內容安全過濾器擋下，依主控 2026-11-10 決定不重試，改以第 4 輪 API 原圖轉寫作為獨立觀察者，root 與 API 的字詞完全一致（US8649203B2、US8760904B2 各有一處 root 為空格、API 為換行）。Claim 1 頁面：US8576602B2 PDF 第 51 頁、US8649203B2 第 52 頁、US8760904B2 第 54 頁、US8848423B2 第 71 頁、US8854859B2 第 55 頁。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 5 輪 API（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次最多兩頁，連同圖式簡單說明頁）讀取；US8848423B2 PDF 第 8–9 頁的 AGY 讀圖因輸出超過 token 上限失敗，依主控決定未重跑，這兩頁只用 API 加 root。root 先記下自己的讀法再逐頁比對；AGY 的圖式簡單說明轉寫有兩處與原圖不一致，以原圖為準記錄。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；AGY 文字審查未被過濾器擋下。r1：Required 17（採納 7、不採納 2、於 r2 送審包補列證據 8），Optional 13（採納 6、不採納 3、補列證據 4）；多數意見來自 r1 送審包漏列 root 記錄的圖面文字。另有兩處是 root 紀錄本身的錯誤，重讀原頁後更正並放入 r2 送審包：US8649203B2 請求項 9 為依附項（依附請求項 1）；US8854859B2 的附屬項說明漏了請求項 28。r2 覆核：五案 Required 0，全部以 r2 定稿（US8576602B2 的 r2 與 r1 位元組相同）；US8854859B2 的 r2 第一次因 AGY 串流中斷沒有結果，依主控決定以同一送審包重跑一次。各案第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依 Claim37 起的同一份待辦規則選出（source-verified、尚無 Claim review，且有可用的 builder payload 與第 4／5 輪 API 的 Claim 1 與圖頁結果）；五案皆在 index-batch16 Attopsemi payload，與同時準備的 Claim40（lsi-nantero 兩案）不重疊。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim39-apply-receipt.json（SHA256 3107e2a9d3036efc7b0ae771cb26e1ced1d50678d4ab96b4d288ec4f572a4835）；claim39-post-apply-check.json（SHA256 6d6915c75365266733b3581682ae9535c3648099eecfafbda27f7bac4f9cd862）；claim-review-batch39/local-test-receipt.json（SHA256 2304467c1825890afb664b2e9e90188384b15f3451b9169c5c3c660a583192ee）；claim-review-batch39/manifest.json（SHA256 dda5e96094733bdb9f53bb27211224c51014c1d2eba868dee1eb9e752528f100）；claim39-integration/candidate/apply-manifest.json（SHA256 4b18feb0c01458e5c77bf52fa431afd2f07da36ec25b06f64b3de2d4af3b2cc2）；claim39-root-verification.json。

---

Claim38 實際進度 — 2026-11-09T19:43:24.512Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Crossbar 公報 US8658476B1、US8716098B1、US8787069B2（index-batch15 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 174 增為 177；沒有新增公報或 metadata 紀錄。其餘 206 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。隔離候選以 Claim37 實際套用的 builder 衍生（改案號、批次名稱與 Claim37 基準收據）；衍生前 Claim37 腳本經唯讀隔離審查，同意的修正只放進 Claim38 版（guard 寫入前比對 README 與帳冊、Claim 1 僅 API 觀察時的欄位與覆蓋檢查、案件限制改取定稿文字）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 174 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim38-20261109T194312Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

三案的接受範圍：Claim 1 文字的觀察方式與先前批次不同。這三案在 Claim37 時，AGY 的 Claim 1 轉寫被 Gemini 內容安全過濾器擋下（判為近似既有著作），依主控 2026-11-10 決定不重試、不改提示，改以第 4 輪 API（OpenAI）原圖轉寫作為獨立觀察者；root 先自讀同一組原頁影像，再與 API 逐字比對，三案完全一致（頁面：US8658476B1 PDF 第 19 頁、US8716098B1 第 16 頁、US8787069B2 第 15 頁）。附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 5 輪 API（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次最多兩頁，連同圖式簡單說明頁）讀取，AGY 讀圖未被擋；root 先記下自己的讀法再逐頁比對，圖號與數字標號全部一致，US8716098B1 圖式說明條目的 AGY 轉寫漏了開頭印出的「FIGS. 1-12」，以原圖為準記錄。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；AGY 文字審查未被過濾器擋下。r1：Required 0；Optional 4，全部採納。r2 覆核：US8787069B2 Required 0，以 r2 定稿（與 r1 位元組相同）；US8716098B1 的 Required 2 項指出 r2 新增的「SUMMARY OF THE DRAWINGS」標題敘述不在送審的 root 紀錄中，r3 改回 r1 寫法；US8658476B1 因 r2 改字多留一個空格，一併改為 r3。r3 覆核後兩案定稿。各案第 1–3 圖以外的圖式未對齊；印刷錯字依原文記錄（US8658476B1 請求項 8「selected selected」等；US8716098B1 請求項 1「the portion of the dielectric material」等；US8787069B2 請求項 1「the bias voltage across」「to stop applying of the bias voltage」）。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：三案即 Claim37 因 AGY Claim 1 轉寫被擋而移出的案件（index-batch15 Crossbar payload，eligible 皆為 true），依主控指示放入 Claim38。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim38-apply-receipt.json（SHA256 3a95a1feba174b07e014dceb5c3dee3f41ae651cbe9371789e83f8457dac151f）；claim38-post-apply-check.json（SHA256 f44006c44ca91cee648336daab04482f7b177b15a5f8c3fd8b3e1ea98b525e71）；claim-review-batch38/local-test-receipt.json（SHA256 5ff7dccd24e94795b9c30ecac2a9f70a9c43647ab21fd85d4118488196b2f3f6）；claim-review-batch38/manifest.json（SHA256 4c89119f83bd18cff7b29b8852e4b04114ac3fa3d76449c201a59276b8a7107a）；claim38-integration/candidate/apply-manifest.json（SHA256 847d1d6752aa4fa65b0607d4334d8d7624a4ef3fec871064f236561120e549df）；claim38-root-verification.json。

---

Claim37 實際進度 — 2026-11-09T18:19:51.778Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Crossbar 公報 US8320160B2、US8426306B1、US8754671B2（index-batch15 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 171 增為 174；沒有新增公報或 metadata 紀錄。其餘 209 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。隔離候選以 Claim36 實際套用的 builder 衍生（改案號、批次名稱、Claim36 基準收據與來源資料夾）；衍生前 Claim36 腳本經唯讀隔離審查，同意的修正只放進 Claim37 版（guard 前檢查候選 gate 與 postcheck gate 結果、前批其餘套用檔案不變、跨頁 Claim 1 斷言、定稿設定一致性與逐頁觀察者覆蓋）。候選產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 171 筆 review 與其他內容。Root 以任務工作區備份 `integration-backups/claim37-20261109T181930Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

三案的接受範圍：Claim 1 文字（root 先自讀第 4 輪 API 送審的同一組原頁影像，再與 API 第一觀察與 AGY 第二觀察逐字比對，三案三方完全一致；頁面：US8320160B2 PDF 第 19 頁、US8426306B1 第 19–20 頁（跨頁）、US8754671B2 第 28 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 5 輪 API（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次最多兩頁，連同圖式簡單說明頁）讀取，root 先記下自己的讀法再逐頁比對，圖號、數字標號與圖式簡單說明全部一致。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）。r1 經 AGY 獨立覆核：Required 0；Optional 6，採納 5、部分採納 1。r2 覆核：US8320160B2 Required 0，以 r2 定稿（與 r1 位元組相同）；US8426306B1 中文待辦把「自第 19 圖起」寫成「第 19 項以後」，改為 r3；US8754671B2 的 Required 3 項源於審查包未含 root 後補讀的說明書第 12 欄原文，r3 把該 root 紀錄作為證據提供並對齊行號。r3 覆核：US8426306B1 Required 0，以 r3 定稿；US8754671B2 的 Required 2 項是因 root 圖頁紀錄「下標轉寫為一般字」被讀成印刷形式（原圖確為下標），r4 刪去兩處括號說明，r4 覆核 Required 0 定稿。各案第 1–3 圖以外的圖式未對齊；印刷錯字依原文記錄（US8320160B2 請求項 4「therebeteeen」、請求項 23「the second sting」；US8426306B1 請求項 1「a third wordline and associated with」「the second device」；US8754671B2 第 3A 圖閘極標示「308B」，說明書同一閘極先印 308B、後印 308A）。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依第 4 輪清單順序，取 index-batch15 Crossbar payload（六案 eligible 皆為 true）的前五案；US8658476B1、US8716098B1 與替補的 US8787069B2，其 AGY Claim 1 轉寫被 Gemini 內容安全過濾器擋下（判為近似既有著作），依 Claim35 先例移出本批並回到待辦，紀錄保留，未重跑。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim37-apply-receipt.json（SHA256 139d7f140009c8265f0619ab9e7266cf93875719c761ff0af6771a056bd3a18e）；claim37-post-apply-check.json（SHA256 929489df0a9267c2f211421a02281fd5f39cbe79b94785dd58bb6a99ee4395e9）；claim-review-batch37/local-test-receipt.json（SHA256 0687488704b933e04fb5221ecb5559050da7559f8cd8c54efe9352d57cda5a2a）；claim-review-batch37/manifest.json（SHA256 8094440cbcf2dd10ccf4815d4e0fb57f215da4c334fa851f2b13ecea26eff3fa）；claim37-integration/candidate/apply-manifest.json（SHA256 83aeb5d009910b4a97300d5121a738ca32de6f612ddabafbb18f4316ccbac5c5）；claim37-root-verification.json。

---

Claim36 實際進度 — 2026-11-09T16:21:14.387Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 eMemory 公報 US7190623B2、US6914842B2、US6975545B2、US7172940B1、US7209392B2（index-batch14 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 166 增為 171；沒有新增公報或 metadata 紀錄。其餘 212 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。隔離候選以 Claim35 實際套用的 builder 衍生（改案號、批次名稱、Claim35 基準收據與來源資料夾，並納入 Claim35 腳本唯讀隔離審查同意的 9 項修正），產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 166 筆 review 與其他內容。Root 以備份 `integration-backups\claim36-20261109T162055Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

五案的接受範圍：Claim 1 文字（root 先自讀第 4 輪 API 送審的同一組原頁影像，再與 API 第一觀察與 AGY 第二觀察逐字比對：AGY 五案與 root 完全一致；API 四案一致，其中 US7190623B2 的 API 以 Unicode 下標與 <sub> 標記寫化學式，還原後一致；US7209392B2 的 API 漏讀原文印出的「is」（"the drain of the is second select transistor"），依原圖以 root 與 AGY 的讀法為準並記錄差異。頁面：US7190623B2 PDF 第 21 頁、US6914842B2 第 12 頁（第 13 頁只確認請求項 2 起點）、US6975545B2 第 11 頁、US7172940B1 第 16 頁、US7209392B2 第 13 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁由第 4／5 輪 API（第一觀察者）與 AGY 自動 read_file（第二觀察者，每次兩頁：PDF 第 2–3 頁；第 4 頁與圖式簡單說明頁，事先拆分以避免 Claim35 的輸出上限問題）讀取，root 先記下自己的讀法再逐頁比對，圖號、數字標號與圖式簡單說明全部一致。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；r1 經 AGY 獨立覆核（Required 9 項，採納 7 項、2 項以原圖證據不採納；Optional 11 項，採納 9 項）；r2 由 AGY 覆核，三案 Required 為 0 即以 r2 定稿，US7190623B2（Required 4）與 US7209392B2（Required 2）經 root 查證後全部修正為 r3，再由 AGY 對 r3 最終位元組覆核，Required 皆為 0。各案第 1–3 圖以外的圖式未對齊；印刷錯字（US7209392B2 請求項 1「the said select gate」「the is second select transistor」、US7172940B1 請求項 1「said second oxide layer」等）依原文記錄。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

選案說明：依清單順序優先低相似度案，但低相似度清單中只有 US7190623B2 具備現行流程可直接使用的 builder payload；其餘低相似度案的來源格式不同（缺 builderInput 或 eligible 欄），需另行決定資格檢查後再處理，本批改以同一 index-batch14 payload 的其餘四案補足。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim36-apply-receipt.json（SHA256 71e8ba8aaa3fcc0530d360e6051ceb71e30f703d09e764d4c4da05977051f71f）；claim36-post-apply-check.json（SHA256 aee633d51f314a990f1a06da0f5f7b088c7070e9db56d172619a664fb5c626e3）；claim-review-batch36/local-test-receipt.json（SHA256 530767ed545cf4d54a11954322fbdd470e4e35f963adbcc8fc45c62143db0a4f）；claim-review-batch36/manifest.json（SHA256 e64b91ed2f04e2fec123ad4cbd3756668876be972c36d92ecdb86d7c680a761d）；claim36-integration/candidate/apply-manifest.json（SHA256 fa9f7b93c221d7658d2a486fa32644812e39b36ce01ecb46e31550e5b2b9b0fe）；claim36-root-verification.json。

---

Claim35 實際進度 — 2026-11-09T12:08:49.779Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Everspin 公報 US10249364B2、US10255216B1、US9870812B2、US9911481B1、US9997239B1（Metadata13 來源）各加上一筆有界的 Claim 1 review，Claim review 數由 161 增為 166；沒有新增公報或 metadata 紀錄。其餘 217 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。隔離候選以 Claim34 實際套用的 builder 衍生（改案號、批次名稱、Claim34 基準收據與來源資料夾），產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 161 筆 review 與其他內容。Root 以備份 `integration-backups\claim35-20261109T120822Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

五案的接受範圍：Claim 1 文字（root 先自讀第 4 輪 API 送審的同一組原頁影像，再與 API 第一觀察與 AGY 第二觀察逐字比對，五案三方完全一致：US10249364B2 PDF 第 13–14 頁、US10255216B1 第 14 頁、US9870812B2 第 13 頁、US9911481B1 第 19 頁、US9997239B1 第 13–14 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 1–3 頁與圖式簡單說明頁由 AGY 自動 read_file 讀取，root 先記下自己的讀法再逐頁比對，圖號、數字標號與圖式簡單說明全部一致；US10249364B2 與 US10255216B1 另有第 4 輪 API 的圖頁讀取（第一觀察者），與 root 一致。US9911481B1 的圖頁 AGY 第一次執行因模型輸出超過上限而失敗、未採用，依主控決定改為同一組四頁拆成兩次執行（各一次）後通過。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；r1 經 AGY 獨立覆核（Required 1 項，已修正；Optional 9 項，採納 8 項），r2 由 AGY 對最終位元組再覆核，五案 Required 皆為 0。各案第 1–3 圖以外的圖式未對齊；US9870812B2 第 2 圖重疊電路與外部來源同標 208、說明書另稱 222，依原文記錄。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim35-apply-receipt.json（SHA256 8f5cadbc54072c582de13c67800241c896817ab56da827bc22811973e50b4799）；claim35-post-apply-check.json（SHA256 792a95af87d4a4d20b0726ca43c0024115a7feafa2b8a48eba6182bd6782c1ec）；claim-review-batch35/local-test-receipt.json（SHA256 40320b80662c425f61b66fcaea2a91cbff5e4c1762a65d71e2bf1d66a6425e76）；claim-review-batch35/manifest.json（SHA256 389b50896325a178c6d97001e4627620fa882edef77b8f8f7fdf3850d093dad5）；claim35-integration/candidate/apply-manifest.json（SHA256 70399c939679e7ab2b627324c86aad7bf560e0bd743558a6f0163b0f2eaef1c3）；claim35-root-verification.json。

---

Claim34 實際進度 — 2026-11-09T08:41:45.945Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata。本批在既有 Everspin 公報 US10269405B2、US10573365B2、US10649942B2、US11176974B2、US12020770B2 各加上一筆有界的 Claim 1 review，Claim review 數由 156 增為 161；沒有新增公報或 metadata 紀錄。其餘 222 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）。隔離候選以 Claim33 實際套用的 builder 衍生（改案號、數量、批次名稱與 Metadata35 基準收據；另依同供應商 API 審查修正三處說明文字），產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 156 筆 review 與其他內容。Root 以備份 `integration-backups\claim34-20261109T084130Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

五案的接受範圍：Claim 1 文字（AGY 原圖自動轉錄；root 先自行打出原頁 Claim 1 再逐字比對，五案字詞一致：US10269405B2 PDF 第 32 頁、US10573365B2 第 11–12 頁、US10649942B2 第 14 頁、US11176974B2 第 15 頁、US12020770B2 第 14 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。Claim 1 頁與圖 1–3 頁（含圖式簡單說明頁）都由只放行該案 PNG 的自動 read_file 執行各跑一次，root 先記下自己的讀法再逐頁比對，圖號、數字標號與圖式簡單說明全部一致。AGY 將頁序從 0 起算，收據的「已檢視」欄位因此部分為空；finalization gate 改以頁碼對回 AGY 原始結果（函式檢查 9/9 符合預期），未重跑任何 AGY。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；r1 經 AGY 獨立覆核（Required 共 11 項：9 項為封包未附 root 已讀的圖式簡單說明，補入 root 事實；2 項修正文字），r2 由 AGY 對最終位元組再覆核，五案 Required 皆為 0。US12020770B2 全文無原生文字層，機器學習流程圖（第 5 圖）未檢視；其說明書副本對第 6 圖的描述與圖式簡單說明不一致，記為未解決。各案第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim34-apply-receipt.json（SHA256 1ce3e5979838c56c90068c8cb63702df00d069f73ae3a38049daf447eb03635e）；claim34-post-apply-check.json（SHA256 c5b622faaefeee1eeaf7b419f687dbdcd095ee4b16ea37b4a4600ad91771cef4）；claim-review-batch34/local-test-receipt.json（SHA256 dca8ef2b0a78e17786c5521507544c0a0bffcd4ef98a2e549c067f3a831d2074）；claim-review-batch34/manifest.json（SHA256 1af68f1cf6997decd6d4ca725af64a31da090fc7d1df1b0eb6fcb969912bbc43）；claim34-integration/candidate/apply-manifest.json（SHA256 540b0c241012854b548311c8efc3d37add69951bff078d130fd2ce27025e4582）；claim34-root-verification.json。

---

Metadata35 實際進度 — 2026-11-09T07:25:00.730Z

隔離工作庫有 860 筆唯一公報：477 筆 legacy 與 383 筆 source-reviewed metadata；其中 156 筆具有另列 Claim review，227 筆 source-reviewed 尚無 Claim review。Metadata35 在已完成 Claim33 的 853／477／376／156 基準上新增七件書目資料（eMemory US10255980B2、US10181342B2；SST US11908513B2；CrossBar US11222696B1、US10964388B2；Adesto US10636480B2、US9373398B1），Claim review 增量為零。227 筆缺 Claim review 只是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

依 專案擁有者 2026-11-09「同意下載並續做」，本批原件只下載清單內檔案、每個請求一次、不重試、不換來源：15 個 HTTP 請求（HTML 8、PDF 7），七份 PDF 共 254 頁。US12665028B2（SST）的頁面回 200 但沒有 citation_pdf_url，未改用其他來源，記為 acquisition pending、未寫入；Batch32 的三件歷史 pending 亦不變。US11908513B2 全 49 頁無原生文字，作者逐頁看圖。

角色與驗證分開記錄：作者為 Claude 子代理，獨立 peer 為 AGY（Gemini，跨供應商）自行讀原頁，root（Claude）自讀七件首頁書目與範圍頁並寫入 gate 1 驗證器。AGY peer 第一次比對只因格式差異（發明人附居住地、PCT 號在 pctData）未對齊，比對器修正後七件全數接受，兩版均保留。14 個雙語來源 builder 案例在唯一一次執行中全數通過。候選以 Batch34 實際套用版衍生（scaffold r1 修正零 pending 斷言、r2 時鐘來源如實標示），檢查並保留既有 853 筆、156 筆 Claim review、家族屬性與七個指定產物；Root 以備份 `integration-backups\index-batch35-20261109T064616Z` 套用 202 個檔案。第一次 postcheck 因檢查器沿用 Batch34「每家族兩件」的假設（本批 SST 只有一件）而失敗，資料本身正確；經主控同意以只修此處的 r1 檢查器重跑一次後通過，兩次證據均保留。本段只在該 postcheck 與現行資料相符後寫入。

接受範圍限書目 metadata：未審查 Claim 1、現行所有權、法律狀態、法律優先權、完整同族或量測性能。A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：index-batch35-apply-receipt.json（SHA256 b9c8c323810239d3968617ce6fd09fafb256db1d92dda347ac63d11220e4106c）；index-batch35-post-apply-check.json（SHA256 090f77224084aa9a1f34e40abb320fb491f591ce0731821dc5a65f7797fa0fac）；index-batch35-mixed-evidence/local-test-receipt.json（SHA256 f1e9238427cf72a7f1d58b4d6224145f4b2801b6dc4ab6a40fa61c6daee9b60e）；index-batch35-mixed-evidence/artifact-manifest.json（SHA256 22c95b4485493ea9be64531b8715277b11dc7e885ec1a654f22a972893c7c1e9）；index-batch35-integration/apply-manifest.json（SHA256 69396657c06d1ab5bc6511e9a61d7570f5c997263a80b465b308252def3edfb9）；root-metadata35-source-review.json（SHA256 909cea936e81577249a7214b7e7c377b661944417a171a713809eeb6dfe85fea）；index-batch35-integration/gate3-r1-authorization.json。

---

Claim33 實際進度 — 2026-11-09T05:06:44.085Z

隔離工作庫有 853 筆唯一公報：477 筆 legacy 與 376 筆 source-reviewed metadata。本批在既有公報 US9530460B2、US11849577B2、US9633723B2、US9627441B2 各加上一筆有界的 Claim 1 review，Claim review 數由 152 增為 156；沒有新增公報或 metadata 紀錄。其餘 220 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）；三個無效綁定變異是測試 2 內的斷言，四案兩語各做一次。隔離候選以上一批實際套用的 builder 衍生（只改案號、數量與批次名稱；最後 closure 仍為對最終位元組的 AGY 跨供應商覆核）產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 152 筆 review 與其他內容。Root 以備份 `integration-backups\claim33-20261109T050610Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

四案的接受範圍：Claim 1 文字（AGY 原圖轉錄，root 逐字對照原頁影像：US9530460B2 PDF 第 18 頁、US11849577B2 第 28–29 頁、US9633723B2 第 31 頁、US9627441B2 第 31 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。依 專案擁有者 2026-11-09「改由 AGY 負責」，獨立原圖觀察改由本機 AGY（Gemini，跨供應商）擔任：四案 Claim 1 頁由 專案擁有者 手動派工（AGY 內部 log 未讀，以 專案擁有者 貼回的畫面紀錄加 root 查證），US11849577B2 PDF 第 29 頁與四案圖 1–3 頁由只放行該案 PNG 的自動 read_file 執行各跑一次，root 另行逐頁查核。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；r1 經 AGY 獨立覆核（Required 共 10 項，全數修正），r2 由 AGY 對最終位元組再覆核，四案 Required 皆為 0。US11849577B2 全文無原生文字層，說明書只讀 PDF 第 24–25 頁；US9627441B2 第 1–3 圖為雙極電晶體實施例，對應請求項 1 場效電晶體的第 5–6 圖未對齊；各案第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim33-apply-receipt.json（SHA256 1ecb8f77f5d508ff870b38462991423047a1c26ff7927771286ea469487c8030）；claim33-post-apply-check.json（SHA256 81a204936be466122de268f2d041e8e47b99760d4ce1d78e10b7f6188217048e）；claim-review-batch33/local-test-receipt.json（SHA256 897f05ac4c7164bf2f9fbd4dc87247cce4708c7090fcf6d45ff04b896f355f71）；claim-review-batch33/manifest.json（SHA256 c727f5487671b693f51a4c15a6446cc626d31edd4a9e32cefdee6864ce707e9e）；claim33-integration/candidate/apply-manifest.json（SHA256 21b7cac1d32d93013e680a20ac8573e9eae6ee63908fbb5809df6463fa47e336）；claim33-root-verification.json。

---

Claim32 實際進度 — 2026-11-09T02:56:28.641Z

隔離工作庫有 853 筆唯一公報：477 筆 legacy 與 376 筆 source-reviewed metadata。本批在既有公報 US11063772B2、US8659954B1、US10833178B2、US9659819B2 各加上一筆有界的 Claim 1 review，Claim review 數由 148 增為 152；沒有新增公報或 metadata 紀錄。其餘 224 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）；三個無效綁定變異是測試 2 內的斷言，四案兩語各做一次。隔離候選以 Claim32 builder（由 Claim31 r2 衍生：改為四案，最後 closure 改為對最終位元組的 AGY 跨供應商覆核）產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 148 筆 review 與其他內容。Root 以備份 `integration-backups\claim32-20261109T025615Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

四案的接受範圍：Claim 1 文字（root 對照原頁影像：US11063772B2 PDF 第 15–16 頁、US8659954B1 第 24 頁、US10833178B2 第 40 頁、US9659819B2 第 20 頁）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。草稿由 Claude root 撰寫並處置所有意見（作者與 root 為同一代理）；r1 經 OpenAI 獨立覆核，追蹤覆核 OpenAI 與 Anthropic 各兩份，r3 確認三份（Anthropic，同供應商），最後由本機 AGY（Gemini，跨供應商）覆核 r4 與有變動的 r5，最後一輪四案 Required 皆為 0。US8659954B1 PDF 第 25 頁與 US9659819B2 PDF 第 21 頁未經影像核對（相關請求項編號只依原生文字），US10833178B2 第 12–15 圖（BARC 流程）未經影像核對，各案第 1–3 圖以外的圖式未對齊。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim32-apply-receipt.json（SHA256 eac8edc41755d3ee2222a344c9b3cf1a01da8f6a7f302a5a1889f1ef3841922d）；claim32-post-apply-check.json（SHA256 22e1dab7a0ae348cd4150a451afcec110865e88174cb842fddcbd040083fa26e）；claim-review-batch32/local-test-receipt.json（SHA256 cfb2f940f5c08db3348c4cb117edf3586e6fd9a86a40be45aa1a8920c89ca6ce）；claim-review-batch32/manifest.json（SHA256 7de8e5de3244cb8a76af8bcdb0e728f3dcfb23bd2f86fe99573ea56d53629314）；claim32-integration/candidate/apply-manifest.json（SHA256 b18007a5c173719845fb0a9352587bf9a496e5fddcf245f6b84152182f27cc39）；claim32-root-verification.json。

---

Claim31 實際進度 — 2026-11-08T18:21:01.815Z

隔離工作庫有 853 筆唯一公報：477 筆 legacy 與 376 筆 source-reviewed metadata。本批只在既有公報 US8941089B2 加上一筆有界的 Claim 1 review，Claim review 數由 147 增為 148；沒有新增公報或 metadata 紀錄。其餘 228 筆尚無 Claim review 的來源核實紀錄是本地深度審查待辦，不是全公司專利分母，也不是已證實的專利缺口。

驗證與內容接受分開記錄：三個限定測試（來源／builder、保全與三個負向綁定、雙語呈現）在唯一一次執行中通過（3 通過，0 失敗／取消／略過／todo）；三個無效綁定變異是測試 2 內的斷言。隔離候選以修正後的 r2 builder 產生並檢查七個指定專利產物，兩語地圖與 verified-publications 反向比對保留既有 metadata、先前 147 筆 review 與其他內容。Root 以備份 `integration-backups\claim31-20261108T182048Z` 套用該候選後，實際收據、雙語資料與七產物 postcheck 均通過。本段只在該 postcheck 與現行資料相符後寫入。

US8941089B2 的接受範圍：Claim 1 文字（root 對照 PDF 第 25 頁影像）、附屬項只記邊界、圖 1–3 對齊並以說明書原文歸屬、說明書只限揭露範圍。圖 2 來源歸屬經 OpenAI 單圖覆核與 r4 追蹤覆核，5 項必改全部解決；圖 1 最後一次由 root 編修結案，之後沒有 API 覆核；2B 第 7 欄鎢／CMP 引文、2A 邊界延伸到第 7 欄、群組定位欄三個選擇性項目保留未做。現行標題、法律狀態、所有權、全球同族與量測性能仍未核實。

US10910561B1 仍排除：Claim 1 第三個材料公式的字形未解，既有 metadata 不變。Claim31 整合程式已依 OpenAI 審查 2f99a76a16d3465c92b29e248fe9513d 的四類必改修為 r2：強制完整綁定、綁定來源測試與 root／peer 接受前置條件、audit／ClaimReview／原 PDF 與 payload 對接、保全目的地不重複也不被生成檔覆蓋。

A／B／C 仍進行中；公司分母與覆蓋率仍未知。H524、D4301、Weebit legacy／來源限制與先前存取阻擋不因本批改變，也不在此重算為新資產或已解缺口。README 已同步到本檢查點。本次文件更新沒有發布、推送、合併、完整掃描或整套測試。以下為先前帳冊的完整原始位元組；歷史數量與執行／帳務敘述屬各自時點。

任務工作區證據：claim31-apply-receipt.json（SHA256 3590f887c0ceb6c08bb7acdb85d819bd43cae1266459752e58a4e8377e53d7e5）；claim31-post-apply-check.json（SHA256 a52bc79a618e76dcc8eb31a84cacca533e16079fd54ab1f29ecdffaa4760b30f）；claim-review-batch31/local-test-receipt.json（SHA256 209f1bd74c619106a6027848eac73fa044ea5abb4110855e6d9a3fef80195a23）；claim-review-batch31/manifest.json（SHA256 6a12eda31265583daca618e5ef82153b8164c7e0a4f39f97dd5a80912dcecc39）；claim31-integration/candidate/apply-manifest.json（SHA256 046169fad59712bae8024645b9cc9a7cd897735edfe02879700a85280d2edb51）；claim31-root-verification.json。

---

Claim30 actual progress — 2026-11-08T14:43:30.349Z

The isolated worktree contains 853 unique publications: 477 legacy records and 376 source-reviewed metadata records. This batch adds exactly two bounded optional Claim 1 reviews to existing publications, US11776626B2 and US8625331B1, increasing the separate Claim-review count from 145 to 147. The remaining 229 source-reviewed records without Claim review are a local depth-review backlog, not a company portfolio denominator or a proven patent gap. No publication or metadata record was added.

Validation evidence remains separate from content acceptance: the three scoped source/builder, preservation/negative-binding and bilingual-render tests passed on their sole execution (3 passed, 0 failed/cancelled/skipped/todo). The three invalid-binding mutations are assertions within test 2. The isolated candidate generated and checked seven named patent artifacts; whole-map and verified-publications reverse equality retained prior metadata, all 145 prior reviews and unrelated content. Root then applied the exact candidate with backup `integration-backups\claim30-20261108T144259Z`; the actual receipt, bilingual data and seven-artifact postcheck passed. This header is emitted only after that actual postcheck and current data agree.

US8941089B2 remains excluded from this batch pending its final content correction/acceptance. US10910561B1 remains excluded with its exact formula glyph unresolved. Their existing metadata and the original four-case selection are preserved. The two admitted reviews do not establish all-figure or full-page semantic coverage, complete assessment of other claims, current ownership, legal status, complete global family, FTO, product mapping or measured performance. Source-native/manual evidence, real provider/image-reader scope, raw findings and correction histories retain their separate roles.

A/B/C remain in progress. Company denominators and coverage rates remain unknown. H524, D4301, Weebit legacy/source limitations and prior access blocks are unchanged by this claim-only batch; none is recounted here as a new asset or resolved gap. README is synchronized to this checkpoint. No publication, push, merge, full scan or full suite is performed by this document update. The complete earlier ledger bytes follow unchanged; historical counts and execution/billing statements are not current statements from this checkpoint.

Evidence in the task workspace: claim30-apply-receipt.json (SHA256 df2d99d18cdc1738d9f6bbf83b2c6b763cce0826dcd99d6bd6f9e903e84df465); claim30-post-apply-check.json (SHA256 fff03ae5ff2c5518a15cad9222d98793838f65f96a81414cea3043739598518d); claim-review-batch30/local-test-receipt.json; claim-review-batch30/manifest.json; claim30-integration/candidate/apply-manifest.json; claim30-integration/result.json. The source three-test and isolated seven-artifact evidence were already saved before this document preparation; actual apply/post receipt bindings are supplied only at execution. No model, network request or test is run by the document writer.

---

Claim29 actual progress — 2026-11-08T11:33:29.762Z

The isolated worktree now contains 853 unique publications: 477 legacy records and 376 source-reviewed metadata records. Exactly four optional Claim 1 reviews were added to existing records (US9620176B2, US9640259B2, US11264564B2, US11005031B2), increasing the separate Claim-review count from 141 to 145. The remaining 231 source-reviewed records without Claim review are a local depth-review backlog, not a company portfolio denominator or a proven patent gap. Publication count and metadata were unchanged.

Actual validation: three scoped source/builder/preservation/bilingual tests passed on their first execution (3 passed, 0 failed, 0 skipped). The isolated candidate generated and checked seven named patent artifacts; reverse equality preserved all existing records, metadata, previous 141 reviews, runtime code and unrelated content. Root applied the fixed candidate with backups at `integration-backups/claim29-20261108T113316Z`, then the actual receipt/data/seven-artifact postcheck passed. No full scan, full suite, publication, push or merge was performed. Original main and its unique changes remain preserved.

Review roles stay separate: actual AGY Flash 3.8 session 84469 assembled 14 bilingual figure notes from saved peer original-image observations; AGY did not view those images. AGY session 6913 reviewed eight workflow drafts. OpenAI gpt-6.1-sol and Claude Sonnet 5.5 performed actual text reviews; root coordinated, reconciled findings and integrated. Four source-first Claim 1 transcriptions, original PDFs, actual image-observer records, API findings, historical corrections and exact reviewed-candidate/formal-copy mappings are retained in 391 frozen source files. Source evidence spans 82 PDF pages; this is not an assertion of full-page semantic or all-figure review.

Corrections and limits: US11264564B2 uses ruthenium / 釕; the withdrawn rhenium reading remains historical. Its Claim2 material grouping and complete Claim7 remain unassessed; the older review's missing-period assertion conflicts with the saved extraction and was not adopted. US9640259B2 retains literal “on either sidewall” without choosing a legal construction or claiming API agreement on that construction. No current ownership, legal status, complete global family or measured-performance conclusion was added.

API execution ledger: 14 calls (OpenAI 6, Claude 8), with one earlier unknown outcome retained and not retried. Known token-cost estimate is US$0.625784, excluding unknown cost; this is not an invoice or proof of per-request promotional deduction. Existing bounded reservations remain held (OpenAI US$1.50, Claude US$2.00). Last official balance evidence at 2026-11-08T10:42:30Z was OpenAI promotional US$48.42 and Claude promotional US$83.37; later balance changes were not checked here. No credit purchase, extra AGY credits or billing-setting change. A denied OpenAI delta dispatch was retried only once through the original review after relevant user-history evidence and then completed; other historical denied operations and 401/403 restrictions remain unchanged.

A/B/C remain in progress: continue source-index screening, depth review, company-denominator reconciliation and global-family evidence. Prior discovery/quarantine/pending sets below are historical, unchanged by this Claim-only batch, and must not be combined as disjoint company assets. README synchronization and broader acceptance remain outstanding. C retains all verified additions rather than reverting to 477. This completion supersedes the older progress counts below; the earlier text is preserved verbatim as history.

Evidence: `claim29-apply-receipt.json`; `claim29-post-apply-check.json`; `claim-review-batch29/manifest.json`; `claim-review-batch29/local-test-receipt.json`; `claim29-integration/delivery/actual-delivery.json` in the task workspace. Claim29 source and candidate evidence are frozen; do not rerun their assembly or overwrite them.

---

目前實際進度以 2026-11-08T09:42:40.003Z 的 Metadata34 套用後檢查為準：工作庫 853 筆唯一公報＝477 筆 legacy＋376 筆 source-reviewed metadata；其中 141 筆具有另列 Claim review，235 筆 source-reviewed 尚無 Claim review。Metadata34 在已完成 Claim28 的 845／477／368／141 基準上新增八件書目資料，Claim review 增量為零。雙語資料與七個限定產物的既有 postcheck 已通過，freshness 差異為空，尚未發布。

本批 eMemory、Everspin、CrossBar、Adesto 各兩件，八份原始公報共 208 頁。作者實讀 74 張唯一完整頁影像，208 頁完成結構篩查，40 頁零原生文字均另有逐頁影像分類；這不是全 208 頁語義審查或 Claim1 驗證。獨立 peer 記錄 28 張完整頁、10 頁原生全文與 8 次裁頁閱讀，和作者、root 的範圍分開。Root 記錄為 12 張唯一原件頁、八件完整雙語 builder inputs 及全部 R1 更動內容。八件獨立覆核接受，剩餘 Required 為零；16 個新增雙語來源案例僅執行一次並全數通過，沒有重跑舊批次或整套測試。

本批保留原件差異與修正歷史：US8941089B2 發明人修正為原印 Chakravarthy Gopalan；US9640259B2、US11776626B2、US10910561B1、US8625331B1 的本文第一項祖先關係未印專利號，不再把封面值套入該本文欄位，封面證據仍保留。US8625331B1 本文直接關係為 continuation。US10910561B1 對 PCT/US2013/054976 的直接關係在封面與本文都是 CIP；真正異文是該 PCT 對 13/585,759 的關係，PDF2 為 CIP、PDF21 為 continuation，未判定何者正確。Root 先前對直接 PCT 的誤讀已撤回並保留紀錄。上述修正未升級為現行所有權、法律優先權、完整同族或 Claim1 認證。

依本次實際集合重算：D4301＝829 筆已在工作庫＋14 筆僅在歷史候選集合＋3458 筆兩者皆無。最後一組依既有 overlay 分為 12 pending＋3 excluded＋3443 筆未在這些帳冊定案。H524 保持 30 promoted、487 錯配或不可歸屬、6 無授權公報、1 歸屬待決，隔離合計 494；14 個 published-ID aliases 不另算資產。索引數、隔離數與尚未定案數都不是已證實專利缺口或全公司資產分母。

Metadata34 八份原件均已取得，沒有新增 acquisition pending。Batch32 的 US12580010B2 仍為 HTML 200 但無 citation PDF URL；US10395699B2、US12020769B2 為當時停止後未嘗試。本次未重試這三件，也未重新對帳其與既有 12 件 overlay pending 的交集，兩組不直接相加；同樣不混入 H494 或 Weebit 舊資料補源。

沿用前次已綁定的限制與待辦，未在本文件任務重新研究：Weebit 21 筆仍屬 legacy，19 份已補原件、兩份仍待核，並非 21 筆 source-reviewed；14 家公司 coverageDenominator 仍未建立，不合計不同申報口徑。既有全球同族圖的局部證據不是完整法律家族，歷史轉讓、研究協議或 terminal disclaimer 不是現行所有權結論。前批 Claim26 首次測試失敗、Metadata32 guard 格式拒絕及 Claim28 寫入前 guard 修正均保留於原文歷史，不改寫為首次成功。

A（Stage14–16）仍需一致口徑的廠商美國清單、深度審查與全球同族證據；B（Stage17–18）仍有探索索引篩選、歸屬核對及新廠商研究；C 仍需有來源的統計、證據層級及整合驗收。A、B、C 均未結案，C 保留新增資料，不將工作庫退回 477。235 筆缺 Claim review 只表示本地來源已核實集合的深度待辦，不能代表全公司待查總量。README 未在本次範圍修改，另列待同步。

本次文件候選僅依既有實際收據與指定資料集合編製，使用 Codex 方案內路徑，未啟動額外 API／AGY 模型會話，也未執行網路請求、測試或產品寫入。API／AGY 的可用性、計費與實際執行結果以 root 另存的正式紀錄為準，本文件不把未完成呼叫宣稱成功，也不推定本批來源由 API／AGY 撰寫。既有被拒操作及 401／403 限制保持原狀；沒有加購、完整掃描、整套測試或發布。兩份候選保留原文完整 bytes 為 suffix，原 845 段落作歷史；待 root 審核後才套用。

[Actual set reconciliation](<mixed34-claim28-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed34-claim28-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08T08:03:19.860Z 的最後套用後檢查為準）：工作庫 845 筆唯一公報＝477 筆 legacy＋368 筆 source-reviewed；其中 141 筆具有另行 Claim review，227 筆 source-reviewed 尚無 Claim review。自前一文件檢查點起，Claim27、Metadata33、Claim28 的實際套用收據依序相接；Metadata33 新增八筆書目，兩批 Claim 工作為既有公報增加深度層。各階段均有通過的雙語與七個限定產物 postcheck，freshness 差異為空。尚未發布。

Metadata33 的八份原公報分屬 eMemory、SST、CrossBar、Adesto，共 214 頁。兩位書目作者合計實讀 68 張唯一完整原圖，另完成全部頁面的結構檢視；獨立 peer 實讀 32 張完整原圖及五頁原生正文，與作者範圍分開。Root 的實讀範圍原文：11 unique original image pages including all eight covers,963 abstract continuation and original provisional conflict; all eight complete bilingual builder inputs. Peer findings and all decisions read6fa127/6fbddf;16-case actual stdout5ba01b. Not214-page root semantic review.。十六個新增雙語書目案例由 root 執行一次並通過；本文件任務未重跑。

US11849577B2 全 30 頁沒有原生文字層，作者逐張原圖分類並綁定人工書目證據，未生成 OCR，也未把摘要的中間抹除閘配置替代為 Claim1 的字線閘與兩個抹除閘。US9530460B2 保留原印 SINGLE-PLOY；US9633723B2 的臨時案號在 PDF2 為 61/500,574、PDF22 欄1為 61/500,547，仍未判定哪個正確，不當成兩件已核實祖案；PCT 申請日與 §371 日期分開。US9659819B2、US9627441B2 的 priorityDate 仍為 null，保留原印祖案日期而不推定法律優先權。八筆新書目均未因此取得 Claim 層、現行權利或完整同族認證。

claim27：root完成8案原始Claim1與完整雙語物件、62張唯一具名原圖、12頁原生全文；peer八案接受且無Required。測試收據記有效三項通過；首次唯一執行標記為true，歷史失敗數為null（null代表該欄未記，非推定零）。作者、peer及root範圍各自保留。

claim28：root完成8案原始Claim1與完整雙語物件、52張唯一具名原圖、16頁原生全文；peer八案接受且無Required。測試收據記有效三項通過；首次唯一執行標記為true，歷史失敗數為null（null代表該欄未記，非推定零）。作者、peer及root範圍各自保留。

Claim28 寫入前 guard 曾因五個既有、已釘選的工作樹外來源路徑停止（ecebda，exit1），尚未寫入產品；這不是平台拒絕或測試失敗。Root 保留失敗版本，核對五個精確路徑、位元組長度及 SHA 後修正範圍檢查，後續實際套用與 postcheck 通過，沒有整個目錄的例外。本文件任務另曾因 Metadata33 交付檔名假設錯誤而停止；已保存失敗 helper，改綁實際 actual-delivery.json，僅沿用逐位元相同的備份，沒有覆寫備份或執行測試。

探索索引集合實算：D4301＝821 筆已在正式資料＋14 筆只在歷史候選集合＋3466 筆兩者皆無；最後一組依既有指定 overlay 帳冊為 12 pending＋3 excluded＋3451 筆尚未定案。H524 維持 30 promoted、487 不符或不可歸屬、6 無授權公報、1 歸屬待決，合計 494 隔離；14 個 published-ID aliases 不另計資產。這些集合不是已證實缺口或全公司資產分母。

Batch32 三件未入庫來源狀態延續：US12580010B2 的 HTML 回應 200，但沒有 citation PDF URL；US10395699B2、US12020769B2 為該次停止後未嘗試，不稱取源失敗。本輪不重試這三件；它們與 D overlay 原十二件 pending 的交集、聯集未判定，不合算為十五件，也不混入 H494 或 Weebit 待補來源。Metadata33 本批八份原件均取得，沒有新增 acquisition pending。

Weebit 21 筆仍為 legacy、0 筆 source-reviewed；19 份已檢原件與兩份缺原件另列。14 家公司 coverageDenominator 保持 null，aggregationAllowed 為 false，不能加總不同口徑申報。既有同族索引維持十群、86 節點、102 啟用邊、一條提議邊、25 個外國公報節點及三份 PDF 參考，不等同完整法律家族。歷史日期衝突、轉讓、共同研究及原印受讓人不升格為現行權利。前批 Claim26 的初次測試失敗及 Metadata32 的 guard 格式拒絕均保留於舊文件原始位元組與前批證據，不改記為首次成功。

A（Stage14–16）仍需一致口徑的公司美國清單、深度審查及全球同族證據；B（Stage17–18）持續來源篩選、歸屬核對及新增廠商研究；C 持續來源統計、證據分層與整合驗收，保留新增公報，不退回 477。A、B、C 均未結案。227 筆來源核實公報尚無 Claim 層，這不是全公司未完成專利數。現行權利、法律狀態、有效優先權、完整同族、產品對應、FTO 與實測效能仍未核實。README 進度未在本次文件範圍重查或改寫，另列對帳待辦。

本次文件工作僅讀取指定收據與資料集，使用已授權 Codex 方案；沒有 API／AGY 呼叫、額度或帳號設定變更，不宣稱使用 API 免費點數。既有被拒 AGY 輸入、ODP401 及403路徑未重試或繞過。Git 與正式站本輪未重查，歷史 exit1 不標為通過。未加購、未全掃、未執行測試或發布；兩份新前綴候選仍由 root 審閱後才套用。

[Actual set reconciliation](<mixed33-claim28-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed33-claim28-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08T07:21:11.728Z 的 Metadata32 postcheck 為準）：工作庫 837 筆唯一公報＝477 筆 legacy＋360 筆 source-reviewed；其中 125 筆具有另行 Claim review，235 筆 source-reviewed 尚無 Claim review。自前一文件檢查點起，Claim26 為八筆既有公報加上 Claim 層，Metadata32 再新增五筆 Everspin 書目；五筆新增公報尚未因此取得 Claim 層。兩階段均有實際套用收據及通過的雙語／七個限定產物 postcheck，freshness 差異為空。尚未發布。

Metadata32 五份原公報共 92 頁。書目作者實讀 35 張具名完整頁，其餘頁面另有結構篩查；獨立 peer 的閱讀範圍另列，不能與作者相加為覆蓋率。Root 實讀 10 張唯一原件頁及 4 頁原生正文，並讀完五案完整雙語書目輸入；這不等於閱讀全部 92 頁語義。十個新增雙語書目案例已通過。US12020770B2 全 15 頁無原生文字，作者及 peer 依原圖逐頁閱讀／分類並保留人工證據，未生成或聲稱 OCR；其技術觀察保留機器學習模型、組態位元及讀寫偏壓脈絡，不把摘要的待機用途替代為 Claim 1 完整審查。

Claim26 的獨立 peer 接受八案，Required 為 0。Root 讀完八案原始 Claim 1、八個完整雙語物件、57 張具名唯一原件頁及 13 頁原生文字；作者、peer、root 各自閱讀範圍分開保留。來源轉錄及非揮發性前言的修訂有歷史版本與重新綁定。驗證首輪三項為兩項通過、一項失敗；修正後只重跑失敗的來源案例並通過，三項有效案例完成，實際共執行四次案例。保留首輪失敗，不改稱首輪全過。本文件任務沒有執行任何測試。

Metadata32 的套用前 guard 計畫曾因 artifact 使用物件格式遭拒；只修正為支援的字串格式後，後續 guard 才通過。初次拒絕與精確修訂另存，未將拒絕改記為通過；此格式事件不等同來源書目測試失敗。

探索索引集合實算：D4301＝813 筆已在正式資料＋14 筆只在歷史候選集合＋3474 筆兩者皆無；最後一組依既有指定 overlay 帳冊為 12 pending＋3 excluded＋3459 筆尚未定案。H524 維持 30 promoted、487 不符或不可歸屬、6 無授權公報、1 歸屬待決，合計 494 隔離；14 個 published-ID aliases 不另計資產。探索索引與歷史候選不是已證實缺口或全公司資產分母。

Batch32 原選八件，取源於第六件停止。US12580010B2 的 HTML 回應 200，但缺 citation PDF URL，沒有替代重試；US10395699B2、US12020769B2 為停止後未嘗試，不稱取源失敗。這三件仍無原公報及書目核實、不入庫；與既有 D overlay 的十二件待決之集合關係本輪未判定，分開保留，不宣稱合計十五件或去重後數量。

Weebit 21 筆仍為 legacy、0 筆 source-reviewed；19 份已檢原件與 2 份缺原件另列，不混加 D pending 或 H 隔離數。14 家公司 coverageDenominator 保持 null，aggregationAllowed 為 false；不能直接加總不同口徑的公司申報。既有同族索引仍為 10 群、86 節點、102 啟用邊、1 提議邊、25 個外國公報節點及 3 份 PDF 參考，不等同完整法律家族。前批 US12301712B2 的原印日期衝突、空文字層與未知 priorityDate 保留，不因本批進度消失；歷史轉讓、共同研究或原印受讓人不升格為現行所有權。

A（Stage14–16）仍需一致口徑的公司美國清單、深度審查及全球同族證據；B（Stage17–18）持續來源篩選、歸屬核對與新增廠商研究；C 持續來源統計、證據分層及整合驗收，保留新增公報，不退回 477。A、B、C 均未結案；235 筆來源核實公報尚無 Claim 層，但這不是全公司未完成專利數。現行權利、法律狀態、有效優先權、完整同族、產品對應、FTO 及實測效能仍未核實。

本輪文件工作使用已授權 Codex 方案，未建立 API／AGY 會話、未查改額度或計費設定，不宣稱使用 API 免費點數。AGY 先前被拒輸入、ODP401 及既有403路徑維持停止，未重試或繞過；AGY 當前提示及可用性未確認。Git 與正式站本輪未重查，歷史 exit1 不標為通過。未加購、未全掃、未執行整套測試、未推送或發布。後續 Claim27 作者／peer 進度尚未納入本檢查點，不能預先加到正式 Claim 數。

[Actual set reconciliation](<mixed32-claim26-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed32-claim26-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08T06:46:22.019Z 的 Claim25 postcheck 為準）：工作庫 832 筆唯一公報＝477 筆 legacy＋355 筆 source-reviewed；其中 117 筆具有另行 Claim review，238 筆 source-reviewed 尚無 Claim review。Metadata31 新增 8 筆 Macronix 公報，Claim25 為同 8 筆另加審查。兩階段已由 root 實際套用；雙語資料與七個限定產物的 postcheck 通過，freshness 差異為空。尚未發布。

本批 8 份原公報共 292 頁。書目作者實讀 99 張具名完整頁，全部 292 頁另做結構篩查；16 個新增雙語來源檢查實際通過。Claim25 獨立 peer 接受 8 案，Required 為 0；root 實讀 8 案完整 Claim 1、8 個完整雙語物件及 55 張具名唯一原件頁面。作者、peer 與 root 的個別實讀、文字閱讀及結構篩查各自記錄，不相加為覆蓋率，也不宣稱每人均語義閱讀全部 292 頁。三項新增範圍內測試及七個產物檢查均已實際通過；本文件任務沒有執行測試。

US12301712B2 的 51 頁原生文字擷取均為空，依原圖建立並保留人工書目證據，沒有生成或宣稱 OCR。兩個原件日期衝突保留：18/097867 的首頁為 2023-01-17，PDF30 正文為 7 Jan 2023；62/370736 的 PDF2 為 2016-08-04，PDF30 為 4 Aug 2018。priorityDate 留空，不擅改原文；17/143097、15/864445 的書目頁定位已在正式來源驗證前更正並另存精確語義差異。US9336867B2 的 IBM/Macronix 合作研究敘述不當作共同所有權。原印角色、continuation、terminal disclaimer、數值及日期證據不升格為現在權利狀態、完整法律同族或有效優先權結論。

探索索引集合實算：D4301＝808 筆已在正式資料＋14 筆只在歷史候選集合＋3479 筆兩者皆無；最後一組＝12 pending＋3 excluded＋3464 筆尚未由指定 overlay 帳冊定案。H524 仍為 30 promoted、487 不符或不可歸屬、6 無授權公報、1 歸屬待決，494 筆隔離。14 個 published-ID aliases 與 4 個獨立書目修補線索不另計資產。探索索引與歷史候選是不同集合，不是已證實缺口或公司全部專利池。

Weebit 21 筆仍為 legacy、0 筆 source-reviewed；19 份已檢原件與 2 份缺原件另列，不混加到 D 的既有 pending 或 H 隔離數。14 家公司 coverageDenominator 保持 null，禁止直接加總口徑不同的公司申報。既有同族資料為 10 個提供者索引群、86 節點、102 啟用邊、1 提議邊、25 個外國公報節點及 3 份 PDF 參考，不代表完整法律家族。Git 與正式站本輪未重查；歷史七個 exit 1 不標為通過。

執行使用已授權 Codex 週方案；API 認證仍未就緒，本批未透過 API 模型執行，也未因此停止可獨立推進的工作。此記錄不聲稱讀得帳戶餘額或量測 API 費用。AGY 先前兩項被拒控制輸入屬歷史事件、未重試，本輪沒有新 AGY 會話；當前提示與可用性未確認。ODP 401、既有 403 及其他拒絕維持原限制，沒有繞過、加購、未批准全掃、整套測試、推送或發布。

下一批 Batch32 原選 8 件，取源在第 6 件停止：已取得 5 份 Everspin 公報、共 92 頁；US12580010B2 的 HTML 回應為 200，但缺 citation PDF URL，沒有替代重試；US10395699B2、US12020769B2 是停止後未嘗試，不稱取源失敗。這 3 件取源待決與既有 D overlay pending 分開保留，不在本 checkpoint 擅自合併或重新計數。US12020770B2 的 15 頁均無原生文字，來源作者正在逐頁原圖核實。五份原件均未納入本次 832／355／117，沒有預報完成數。

A（Stage 14–16）仍需一致口徑的全公司美國清單、所需深度審查及全球同族證據；B（Stage 17–18）持續來源篩選、Adesto 歸屬與新增廠商研究，歷史候選處理完成不代表公司資產研究完成；C 仍需有來源的總量統計、證據分層及整合驗收，保留新增公報，不退回 477 件。A、B、C 均未結案。剩餘 238 筆來源核實公報尚無 Claim 層；數量目標不降低逐案證據、未決保留或來源品質要求。

[exclusive-index-batch31-macronix-audit.json](exclusive-index-batch31-macronix-audit.json) / [claim-review-batch25-audit.json](claim-review-batch25-audit.json) / [Actual set reconciliation](<mixed31-claim25-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed31-claim25-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08T06:18:37.781Z 的 Claim24 postcheck 為準）：工作庫 824 筆唯一公報＝477 筆 legacy＋347 筆 source-reviewed；其中 109 筆具有選配 Claim review，238 筆 source-reviewed 尚無 Claim review。Metadata30 新增 8 件，Claim24 為同 8 件追加審查。兩階段均由 root 實際套用，雙語資料與七項限定產物的 postcheck 已通過、freshness 差異為空；尚未發布。

本批為 Crossbar 3 件、SST 3 件、eMemory 2 件，8 份原公報共 241 頁。書目作者實視 42 張具名完整頁，16 個新案雙語來源檢查首次通過；八件 Claim 均獲唯一獨立 peer 接受，Required 為 0。root 完整讀過八件 Claim 1、八份雙語物件及 58 個具名唯一原件頁面；作者、peer 與 root 的視讀、文字讀取與結構巡覽各自記錄，不相加或宣稱各方皆深讀全部 241 頁。三項新案局部測試與七項產物候選驗證均首次通過；本文件階段未重跑測試。沿用既有中性公報分組，保留所有舊欄位、來源註記與審查，沒有提升 Tier 1 或改產品程式。

原刊角色、直接記載的臨時申請／外國優先權、相關案異文、terminal disclaimer 與未核實值均保留。US9035276B2 的 PDF12 雖無文字層，原圖仍有 Figures 10、11，不能稱為空白。各案的完整主項、從屬項、其他獨立項、附圖與說明書邊界分開；現在權利人、法律狀態、優先權資格、完整全球同族、產品對應、FTO 與實測效能仍未核實。

本次直接重算集合：D4301＝800 件已在正式資料＋14 件僅在歷史候選集合＋3487 件兩者皆無；最後一組＝12 pending＋3 excluded＋3472 件尚未由指定 overlay 帳冊定案。H524 仍為 30 promoted、487 不符或不可歸屬、6 無授權公報、1 歸屬待決，494 件隔離；14 個 published-ID aliases 與 4 件獨立書目修補線索不另算資產。探索索引不是已證實缺口、完整 NVM 池或公司資產分母。

Weebit 21 筆維持 legacy、0 筆 source-reviewed；19 份原件補驗與 2 件缺原件仍分列，不加入 D 的 12 pending 或 H494。14 家公司 coverageDenominator 保持 null、禁止直接加總；既有 10 個提供者索引群、86 節點、102 啟用邊、1 提議邊與 25 個外國公報節點中的 3 個 PDF 參照，均非完整法律家族。A／B／C 尚未完成；Git／正式站本輪未重查，歷史七個 exit 1 不改稱通過。

實際工作沿已授權 Codex 週方案持續；API 認證未就緒，本批未使用 API 模型，亦未因此停下其他已授權工作。此 checkpoint 不記錄帳戶餘額或憑證，不宣稱已量測 API 費用。AGY 先前兩次非空控制輸入遭拒、未執行且未重試，目前 prompt／可用性未證實；沒有新增 AGY 會話。ODP 401、既有 403 與其他停止路徑保留原限制，未繞過。未加購、未做完整掃描或整套測試，未推送或發布。

下一批 Batch31 已取得 8 份 Macronix 原件、共 292 頁；Metadata31、三名 Claim25 作者與獨立 peer 已實際啟動。US12301712B2 全 51 頁的原始文字擷取為空，須保留空擷取並依原圖建立可追溯人工證據，不能製造 OCR。上述八件尚未准入，不計入目前 824／347／109，也不因成功取源推定書目或 Claim 已完成。

A（Stage 14–16）仍需一致口徑的廠商美國清單、原件及深度審查與全球同族證據；B（Stage 17–18）繼續探索篩選、Adesto 歸屬及新增廠商研究，歷史候選已分類不等於全部問題解決；C 持續補足有來源的公司統計、證據分層與整合驗收，保留新增紀錄、不退回 477 筆。其餘 238 筆來源紀錄尚無 Claim 層；不為數量目標降低原件、主項或未知值標示要求。

[exclusive-index-batch30-mixed-audit.json](exclusive-index-batch30-mixed-audit.json) / [claim-review-batch24-audit.json](claim-review-batch24-audit.json) / [Actual set reconciliation](<mixed30-claim24-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed30-claim24-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08T05:58:34.181Z 的 Claim23 postcheck 為準）：工作庫 816 筆唯一公報＝477 筆 legacy＋339 筆 source-reviewed；其中 101 筆具有限定 Claim review，238 筆 source-reviewed 尚無 Claim review。Metadata29 新增 8 件，Claim23 對其中 8 件加入 Claim review。兩階段皆已由 root 實際套用並通過局部 postcheck；7 個限定產物的 freshness 差異為空，尚未發布。

本批為 Crossbar 3 件、SST 3 件與 eMemory 2 件，共 8 份原始 PDF、266 頁。書目作者實視 61 張具名完整頁，16 個新案雙語檢查通過；Claim 作者、獨立 peer 與 root 的實讀範圍分別保存在 audit／receipt，root 完整讀過八件 Claim 1 及八份雙語物件，不把這些重疊範圍相加或稱為各自深讀全部 266 頁。最終八件均獲 peer 接受；3 個新案局部測試通過，文件階段未重跑測試。沿用既有公報分組，未改產品程式或提升為 Tier 1。

US11663455B2 的 18 頁文字層全空，保留原始空擷取並另存人工轉錄與原圖對應；其技術為 ReRAM，不推定浮閘／反熔絲產品。US9640263B2 對 10/764,381 的兩個原刊日期保留為衝突、priorityDate 為 null；US9601164B2 原題 SINGLE-PLOY 保留。技術層分開標示主項、從屬項、附圖與說明書；現行權利人、法律狀態、法律優先權、完整全球同族與實測效能仍未核實。

集合對帳：D4301＝792 件已在正式資料＋14 件僅在歷史候選集合＋3495 件兩者皆無；最後一組＝12 pending＋3 excluded＋3480 件尚未在指定 overlay 帳冊定案。H524 仍為 30 件已升入與 494 件隔離；14 個 published-ID aliases 與 4 件獨立書目修補線索不是另增資產。探索索引不是已證實缺口或全公司專利分母。Weebit 兩件缺原件與探索 pending 集合分開；14 家公司 coverageDenominator 仍未知、不可加總，全球同族與三層資料邊界保持。A、B、C 尚未全部完成；Git／正式站狀態本輪未重查，原有七個 exit 1 不改稱通過。

本次恢復時已讀回可用的 Codex 週額度，以已授權方案內路徑接續。本機 API 認證尚未就緒，本批沒有 API 模型請求，不以 API 阻塞停止其他已授權工作；帳務證據保存在本機任務交接。AGY 先前兩次非空控制輸入遭拒、未執行且未 retry；目前 prompt／可用性未證實，沒有新 AGY 會話。ODP 401 與既有 403 路徑維持停止，未重試或繞過。未加購、未做全專案掃描或整套測試、未推送或發布。下一批 Batch30 八份原件共 241 頁已取得，書目與 Claim24 審查進行中，尚未納入正式數量；未決保持未決。

A（Stage 14–16）仍須完成一致口徑的廠商美國清單、原件與深度審查及全球同族證據；B（Stage 17–18）繼續處理可驗證的探索資料、Adesto 歸屬及新增廠商資料，歷史候選已分類不等於全部問題解決；C 持續補足有來源的公司統計、分層說明與相應整合驗收，保留新增紀錄、不退回 477 件。API 認證未就緒不阻斷已授權的 Codex 工作；本文件工作未啟動 API 呼叫，不把可用性或使用量當成已核實。

[exclusive-index-batch29-mixed-audit.json](exclusive-index-batch29-mixed-audit.json) / [claim-review-batch23-audit.json](claim-review-batch23-audit.json) / [Actual set reconciliation](<mixed29-claim23-progress-docs-candidate-revision2/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed29-claim23-progress-docs-candidate-revision2/bounded-context-reconciliation.json>)

---

The following original bytes remain historical snapshots; the current checkpoint and actual receipts take precedence.

目前實際進度（以 2026-11-08 00:38:19.648Z 的 Claim22 postcheck 為準）：雙語各 808 件唯一公報＝477 件 legacy＋331 件 source-reviewed，其中 93 件已有有界 Claim review，238 件 source-reviewed 尚無 Claim review。Metadata28 增加 8 件公報，Claim22 為同 8 件增加 Claim review；相較上一個 800／323／85 checkpoint，分別增加 8／8／8。兩階段均已由 root 正式套用並通過 actual postcheck，7 個限定產物的 freshness 差異均為空。

本批由 Codex 實際取源與研究：8 份 PDF 共 268 頁；書目作者實視 38 張具名原頁，16 個新案雙語局部檢查通過。Claim 作者、獨立 peer 與 root 的閱讀範圍各自留在 audit／receipt；peer 實視 64 張原頁，root 實視 43 張具名圖、讀完整 8 件 Claim1 與 8 份雙語物件，另讀必要文字頁，這些重疊範圍不相加，也不代表各方深讀全部 268 頁。US10608180B2 的獨立 Claim10 選項邊界及 US10186322B2 摘要的同時性暗示已修正，原 Required／舊稿仍保留；最終 8 案均獲 peer 接受。3 個新案局部測試首次執行通過，文件定稿未重跑測試。Crossbar／SST 沿用既有分類；US10056907B1 原刊相關案號異文仍保留，未推定法律同族。

集合邊界不變：D4301＝784 件已正式收錄＋14 件僅在歷史候選集合＋3503 件兩者皆無；3503＝12 pending＋3 excluded＋3488 尚未在這些 overlay 台帳定案。H524 中 494 件仍隔離；14 個已知 published-ID aliases 與 4 件獨立書目修補 queue 不另算新資產。這些索引集合不是公司、NVM 或有效權利的完整分母，未選案亦不等於拒絕資產。Weebit、公司／全球完整範圍、現有權利及同族未知保留；A／B／C 均未完成，Git／發佈狀態不由本次局部工作推定。

Next29 已於 2026-11-08 00:37:48.675652Z 由 Codex root 完成 8 份 PDF、266 頁、16 次 HTTP 請求的取源，0 retry／denial；實際 completion-v2、三份來源 receipt 與 root source handoff 均綁定。這 8 案目前僅 sources-acquired-not-reviewed，尚未書目／Claim 語意審查，未納入 808／331／93；先前 prepared-only 時點的原紀錄保持不變。

點數使用已授權，實際billing/livequota未重核。本批未新增 AGY／外部模型會話；Codex 代理確有執行研究，不能解讀為零模型用量。AGY 先前兩次非空控制輸入遭拒、未執行且未retry，控制仍停止、目前 prompt 未證實；ODP 401 路徑維持停止，無重試或認證繞過。本 checkpoint 僅更新實際進度與來源綁定，不改既有授權邊界或宣稱完成全部研究。

[exclusive-index-batch28-mixed-audit.json](exclusive-index-batch28-mixed-audit.json) / [claim-review-batch22-audit.json](claim-review-batch22-audit.json) / [Actual set reconciliation](<mixed28-claim22-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed28-claim22-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes are retained as historical snapshots; the current checkpoint and its actual receipts take precedence.

## 最新實際檢查點：力旺來源第 27 批與 Claim 第 21 批

截至 2026-11-08 00:12:14 UTC，兩階段已實際套用並完成指定範圍檢查。正式庫為 **800 筆公報紀錄＝477 筆 legacy＋323 筆來源核實紀錄；其中 85 筆附 Claim 審查，238 筆來源核實紀錄尚無 Claim 層**。Metadata27 於 00:03:41 UTC 增加 8 筆來源紀錄，Claim21 於 00:12:00 UTC 為同 8 筆增加 Claim 層。兩語各有 800 個唯一 ID，七個指定衍生檔案的範圍內新鮮度檢查無差異。未升為 Tier 1，也不代表 800 項有效權利或完整公司資產。

本輪納入力旺 **US9425204B2、US10664239B2、US10096368B2、US10410697B2、US10038003B2、US9830991B2、US9786340B2、US9613663B2**。八件均完成原公報書目與 NVM 相關性核實，沒有新增待決或排除；既有中性 NVM 公報分組由 61 增至 69 筆。原有紀錄、來源註記、77 筆既有 Claim、拓撲、公司揭露及程式／UI 均保全，Claim21 只追加本輪八件的選配審查。

原件由 **Codex root 實際取得 8 份 PDF、共 132 頁，16 次 HTTP200，無本批取源重試或拒絕**。metadata 作者另列 33 個完整原頁視讀實例，與文字／頁型結構篩查分開。Claim 作者保存完整 Claim1、必要從屬與其他獨立項邊界、正反圖及說明書範圍；唯一獨立 peer 另讀原件後比較雙語物件，最終八件均無 Required，其紀錄為 **60 個圖頁與 43 個文字頁**，兩組有重疊，不能相加稱為 103 個不同頁。root 完整讀取八案 Claim1 和雙語物件，視讀 **34 個具名影像實例**。上述各角色範圍分列，不把 132 頁原件取得或影像生成寫成所有人皆通讀全部頁面。

測試前，US10664239B2 的圖說引文已恢復原印文字；US9786340B2 的 Claim1 逐字稿已恢復原印逗點而非新增連接詞。初稿與獨立 peer 修訂紀錄保留；現行審查採用 manifest 綁定的 active peer 路徑與 SHA。原揭露、實施例、局部圖面與完整主項限制分開處理，沒有因此推定法律權利、完整家族、產品實施或獨立實測效能。

metadata 的 16 個新案雙語局部檢查首次全通過，整合的單次七檔限定 gate 通過；Claim21 三項局部案例首次且唯一一次測試執行為 **3 通過、0 失敗**。但 **root native guard 的首次執行 cc9b8e 確實 exit1**：讀到歷史 canonical peer 收據，與凍結 active revision 的物件 SHA 不符，於任何產品寫入前攔截。修正為逐筆使用 exact hash-pinned peer-manifest active paths，保留完整來源／接受狀態檢查後，b195c1 成功套用 640 檔；失敗詳見 `claim21-guard-failure-record.json`，沒有抹除或改寫為一次全成功。兩階段 actual postcheck 皆通過；本文件工作未新增測試、建置、網路、Git 或全專案掃描。

定向對帳為 **D4301＝正式收錄 776＋歷史候選但未正式收錄 14＋兩者皆非 3,511**；最後一組為 **12 待決＋3 已排除＋3,496 在指定帳冊尚未完成判定**。本輪八件移入正式庫，既有待決／排除集合不變。歷史 **H524＝30 已修正納入＋487 不符或不可歸屬＋6 無授權公報＋1 歸屬待決**，隔離 494 不變；14 個已知 published-ID aliases 另行保全，不另加為資產或待決數。索引與帳冊不是公司 NVM 專利池分母，未判定不等於已確認缺口。

**Codex 實際執行；點數使用已授權，實際billing/livequota未重核。** AGY 先前兩個控制輸入被拒、未執行且未retry，本輪無新增 AGY 控制輸入，現況 prompt／可用性仍未核實。先前 ODP HTTP401 路徑保持停止，未retry或繞過認證；US12525272B2、US12431905B2 仍缺原授權 PDF、未入庫。未另啟 AGY／Claude／外部 API 模型會話或購買額度，不宣稱零 Codex 推論，也不新增使用者通用審批閘門。

公司覆蓋率分母、目前權利人／有效權利與完整全球同族仍未知，14 家公司揭露禁止直接加總。既有拓撲為 10 個提供者索引群、86 節點、102 啟用邊，另有 1 個提議邊；25 個外國公報節點只有 3 個原 PDF 參照，申請／公報／授權類別不混算。Weebit 21 筆仍為 legacy、0 筆來源核實，19 份原件補驗與 2 件缺原件的工作不混入 D4301 的 12 件待決。既有 PPUBS 限流、EPO403 與其他停止路徑、具名範圍的歷史 Git 結果均保留原界線。

**A／B／C 仍未全部完成。** Batch28 的 8 件 Crossbar／SST 已由 root 於 00:09:40 UTC 實際取源，合計 **8 份 PDF、268 頁、16 次請求，0 retry／denial**；狀態為 **sources-acquired-not-reviewed**，尚未完成書目或 Claim 審查，沒有加入 800 筆、來源核實數或 Claim 數。另 4 件書目補正候選保持獨立且未核實。後續須依原件逐案判定 Batch28、補足其餘 238 筆來源紀錄的 Claim 層及公司／全球家族證據；不能為數量目標降低來源或主項要求。以下原文保留為完整歷史 bytes，現況以本段與實際收據為準。

[exclusive-index-batch27-ememory-audit.json](exclusive-index-batch27-ememory-audit.json) / [claim-review-batch21-audit.json](claim-review-batch21-audit.json) / [Actual set reconciliation](<ememory27-claim21-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<ememory27-claim21-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes are retained as historical snapshots; the current checkpoint and its actual receipts take precedence.

## 最新實際檢查點：混合來源第 26 批與 Claim 第 20 批

截至 2026-11-07 23:46:13 UTC，兩階段已實際套用並完成指定範圍檢查。正式庫為 **792 筆公報紀錄＝477 筆 legacy＋315 筆來源核實紀錄；其中 77 筆附 Claim 審查，238 筆來源核實紀錄尚無 Claim 層**。Metadata26 於 23:38:27 UTC 增加 8 筆來源紀錄，Claim20 於 23:46:00 UTC 為同 8 筆增加 Claim 層；兩語各有 792 個唯一 ID，七個指定衍生檔案的範圍內新鮮度檢查無差異。未升為 Tier 1，也不代表 792 項有效權利或完整公司資產。

本輪實際納入 Adesto 的 **US8659926B1、US10984861B1**，以及 Macronix 的 **US8624236B2、US9972660B2、US7932507B2、US8637844B2、US9799663B2、US8853818B2**；8 件來源結果均符合本輪 metadata 條件，沒有新增待決或排除。沿用兩家既有中性 NVM 公報分組，原角色、書目、來源限制與 US8637844B2 內頁 B1／首頁 B2 的印載異常均保留。原有紀錄、來源註記、69 筆既有 Claim、拓撲、公司揭露與程式／UI 保持原範圍；Claim20 只新增這 8 件的選配 Claim 審查。

原件由 **Codex root 實際取得 8 份 PDF、共 191 頁，16 次 HTTP200，無本批取源重試或拒絕**。metadata 作者以文字、頁型結構和接觸表核對，另有逐案列明的 39 個完整原頁影像閱讀紀錄；Claim 作者各自保存完整 Claim1、必要從屬／其他獨立項界線、正反圖與說明書閱讀範圍。唯一獨立 Claim peer 另行讀取原件後逐案比較雙語物件，8 件最終均無 Required。root 完整閱讀 8 案 Claim1 及雙語物件，實視的影像實例為原觀察收據 22 個加後續 15 個，共 **37 個已列舉實例**，包括三張經旋正的原圖。作者、peer 與 root 的範圍分開記錄；191 頁的取得、生成或結構篩查不等於三方皆完成 191 頁語義視讀。

同行提出的兩項從屬範圍問題已於測試前修正並保留初稿／初審：US10984861B1 Claim5 未明文要求第二參考訊號取平均；US7932507B2 Claim11 直接依附 Claim1。已揭露效益、實施例數值與獨立實測，以及部分製程圖與完整主項，維持不同證據層級。現在權利人、法律狀態、有效期、法律優先權資格、完整全球同族、產品對應、侵權與實測效能仍未核實。

metadata 的 16 個新案雙語局部建構檢查首次全通過；候選七檔限定 gate 執行一次通過。Claim20 的三項局部案例亦經既定 verification gate **首次且唯一一次測試執行，3 通過、0 失敗、0 跳過**。測試前曾修正頁文字檔命名、局部變數遮蔽與未定義變數的準備問題，原準備失敗紀錄保留，不能混寫為測試失敗或略去。兩階段 actual 套用後的指定範圍檢查皆通過；本文件工作未重跑測試、建置、網路、Git 或全專案掃描。

定向集合對帳為 **D4301＝正式收錄 768＋歷史候選但未正式收錄 14＋兩者皆非 3,519**；最後一組為 **12 待決＋3 已排除＋3,504 在指定帳冊尚未完成判定**。本批八件由未完成判定集合移入正式庫，既有待決與排除集合均未變。歷史 **H524＝30 已修正納入＋487 不符或不可歸屬＋6 無授權公報＋1 歸屬待決**，隔離 494 不變；14 個已知 published-ID aliases 另行保全，不另加為資產或待決數。這些索引／帳冊集合不是公司 NVM 專利池分母，未判定也不是已確認缺口。

**US12525272B2、US12431905B2** 仍缺原始授權 PDF，維持既有待決且未入庫；先前 ODP HTTP401 路徑保持停止，未retry或繞過認證。**Codex 實際執行；點數使用已授權，實際billing/livequota未重核**，不宣稱零模型推論或已量測計費。AGY 先前兩個控制輸入被拒、未執行且未retry；本輪沒有新增 AGY 控制輸入，現況 prompt 與可用性仍未核實。未另啟 AGY／Claude／外部 API 模型會話或購買額度；此處不新增使用者通用審批閘門。

公司覆蓋率分母、目前有效權利與完整全球同族仍未知，14 家公司揭露禁止直接加總。既有拓撲仍為 10 個提供者索引群、86 節點、102 啟用邊，另有 1 個提議邊；25 個外國公報節點只有 3 個原 PDF 參照，申請／公報／授權類別不混算。Weebit 21 筆仍是 legacy、0 筆來源核實；19 份原件補驗與 2 件缺原件的工作不混入 D4301 的 12 件待決。先前 PPUBS 限流、EPO403 與其他已停止路徑維持原邊界；Git 歷史結果僅代表當時具名範圍，沒有本輪全庫乾淨的宣稱。

**A／B／C 仍未全部完成。** 下一批 Batch27 已準備 8 件力旺索引候選：US9425204B2、US10664239B2、US10096368B2、US10410697B2、US10038003B2、US9830991B2、US9786340B2、US9613663B2；狀態為 **prepared-not-executed，尚未取源**，不計入 792 筆或任何已核實分母。其凍結選案時的 784／307／69 保留為歷史基線，v2 已刷新並綁定目前 792／315／77，八個 ID 不變且與正式庫交集為空；以 next-batch27-selection/handoff-manifest-v2.json 及其 plan／script-v2 為後續交接；另 4 件書目補正候選保持分開，未被視為新來源或完成判定。後續按既有授權逐案取源與核實，並補足其餘 238 筆來源紀錄的 Claim 層及公司／全球家族證據；不得為數量目標降低原件與主項要求。以下舊文完整保留為歷史快照，現況以本段和實際收據為準。

[exclusive-index-batch26-mixed-audit.json](exclusive-index-batch26-mixed-audit.json) / [claim-review-batch20-audit.json](claim-review-batch20-audit.json) / [Actual set reconciliation](<mixed26-claim20-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<mixed26-claim20-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes are retained as historical snapshots; the current checkpoint and its actual receipts take precedence.

## 最新實際檢查點：Everspin 第 25 批與 Claim 第 19 批

截至 2026-11-07 23:08:41 UTC，兩階段均已實際套用並完成指定範圍檢查。正式庫為 **784 筆公報紀錄：477 筆原有 legacy、307 筆來源核實紀錄，其中 69 筆附 Claim 審查、238 筆尚無 Claim 審查**。本輪從 782／305／67 增加 2 筆來源紀錄，再為這 2 筆增加 Claim 層，成為 784／307／69；未升為 Tier 1，也不代表 784 項目前有效權利或完整公司資產。Metadata25 套用時間為 23:05:19 UTC，Claim19 為 23:08:29 UTC；最後雙語各 784 個唯一 ID，七項衍生產物的範圍內新鮮度檢查沒有差異。

四件選案中，**US12142309B2、US12299182B2** 已依原始授權 PDF 納入，並完成完整 Claim 1 原文、雙語要件、從屬與其他獨立項界線及必要附圖審查。來源作者與獨立同行讀取這兩份合計 24 頁的掃描原件；root 實際視讀其中 17 頁並完整閱讀兩案雙語物件，沒有將影像生成當成視讀，也沒有宣稱 root 讀完全部 24 頁或執行 OCR。兩案保留中性 NVM 分組及各自主項限制；附圖實施例、預期數值與量測結果、法律狀態和完整家族仍分開處理。同行總綁定為 `claim-review-batch19/peer-bindings.json`。

**US12525272B2、US12431905B2 仍缺原始授權 PDF，沒有入庫或增加 Claim 數。** Google Patents HTML 可讀不等於原件已取得。補源於 23:00:24 UTC 對 USPTO ODP 指定產品 metadata URL 收到 HTTP 401，該路徑隨即停止，未重試、登入、嘗試認證或改道取得被拒資源；兩案 PDF hash 與頁數仍未知。本輪實際來源取得與審查由 Codex 執行，在既有點數使用授權範圍內協作；本輪未重新核實實際計費歸屬與即時餘額；不是零模型推論或零用量。AGY 先前的兩次控制輸入遭自動審查拒絕，未執行也未重試，未宣稱控制恢復或重新驗證即時額度；未另啟 AGY／Claude／外部 API 模型會話或購買額度。

Claim19 的三項局部測試經既定 verification gate 執行：**首輪 2 通過、1 失敗**，失敗為測試 fixture 對逐字稿 CRLF／LF 的比較誤判；修正該比較後，**只重跑失敗的來源建構案例，1 通過、0 失敗**。三個不同案例最終均通過，實際共有兩次有界執行；原 PDF、逐字稿、audit 與 Claim 物件 bytes 未因這項測試修正而改變。沒有把首次失敗寫成一次全通過，沒有重跑未變的兩案例或整套測試。本次文件更新也沒有新增測試、建置、Git、網路或全專案掃描。

定向集合對帳保持 **D4301 = 正式收錄 760 + 歷史候選但未正式收錄 14 + 兩者皆非 3,527**；後者為 **12 待決 + 3 已排除 + 3,512 在指定帳冊尚未完成判定**。新待決正是上述兩件缺 PDF 案，沒有新增排除。歷史 **H524 = 30 已修正納入 + 487 不符或不可歸屬 + 6 無授權公報 + 1 歸屬待決**，隔離 494 不變；14 個已知 published-ID aliases 保持獨立對帳，不另加為資產或待決數。這些索引與帳冊集合不是公司 NVM 專利池分母，也不能將未決或未判定直接稱為已確認缺口。

公司覆蓋率分母、目前權利人／有效權利、完整全球同族仍未知，14 家公司揭露禁止直接加總。既有拓撲仍是 10 個提供者索引群、86 節點、102 啟用邊；25 個外國公報節點僅 3 個有原 PDF 參照，不等於全家族核實。Weebit 21 筆仍為 legacy、0 筆來源核實；其 19 份補存原件及 2 件缺原件的審查工作不混入 D4301 的 12 件待決。先前 PPUBS 限流、EPO 403 與其他已停止的來源路徑維持原邊界；既有 Git 紀錄也只證明當時指定路徑的有限結果，沒有本輪全庫乾淨的宣稱。

**A／B／C 仍未全部完成。** 下一批已保存 8 件嚴格候選與 4 件書目補正候選的選擇清單；原選案時點 67 Claim 與後續 69 Claim 的實際基線更新分開保存，候選 ID 未變。這 12 件尚未取源或准入，不計入目前 784 筆。後續須依原件逐案判定、補足其餘來源紀錄的 Claim 層及公司／全球家族證據；沒有為數量目標降低來源或主項核對要求。以下舊文完整保留為歷史快照，現況以本段和實際收據為準。

[exclusive-index-batch25-everspin-audit.json](exclusive-index-batch25-everspin-audit.json) / [claim-review-batch19-audit.json](claim-review-batch19-audit.json) / [Actual set reconciliation](<everspin25-claim19-progress-docs-candidate/actual-set-reconciliation.json>) / [Evidence and boundaries](<everspin25-claim19-progress-docs-candidate/bounded-context-reconciliation.json>)

---

The following original bytes are retained as historical snapshots; the current checkpoint and its actual receipts take precedence.

# 最新進度：混合來源批次 index-batch24 與 Claim18

截至 2026-11-07 22:48:55.473 UTC，隔離工作樹已套用並通過局部驗證：**782 筆＝477 legacy＋305 source-reviewed；67 筆具有 ClaimReview**。本輪新增 12 筆書目與 12 筆 ClaimReview；新入庫 12 筆皆已有本輪主項審查，source-reviewed 中仍有 238 筆無 ClaimReview。legacy 標籤不代表全部已完整深審。

本輪為 Macronix 8 件、Impinj 4 件，採中性 NVM 公報分組，保留既有家族與記錄；不把相變化案強歸 Flash，也不把 Impinj 名稱當作 AEON 產品證據。原刊角色、關聯申請及更正證書逐案保留；例如 US7133313B2 的更正只涉及 Claim 85，未更改 Claim 1。24 項雙語書目建構檢查、16 項新分組契約檢查及 3 項 Claim 局部測試通過；12 件獨立 peer 無 Required。兩次實際套用後的七項限定生成物檢查均 changed=[]，不是全站或整套測試。

實檔集合為 D4301：758 筆在正式庫、14 筆在 H524 但不在正式庫、3529 筆兩者皆非；最後一組＝3516 筆未由具名帳冊完成處置＋10 筆待決＋3 筆排除，不是已確認專利缺口。H524 仍為 30 promoted、487 mismatch、6 無授權公報、1 歸屬待決，494 筆隔離不變。

取源與審查實際由 Codex 執行；root native session19870 取得 12 組 HTML／PDF，全 HTTP 200，共 213 頁。全文文字／結構檢查與列出的原圖視讀分開記錄，不把 213 頁等同全頁深審。AGY 本輪僅空輸入唯讀 poll，未傳新工作；空回覆不能確認目前提示畫面、程序狀態或有無待確認。先前 slash 與 form-feed 控制因目前提示／待輸入狀態不可見、可能超出有界操作而被自動審查拒絕，均未執行、未重試；確切理由另存補充，原狀態紀錄不改。未新開 AGY 會話、改設定或加購，本輪未重核即時額度。

Weebit 21 筆 legacy 中 19 筆原件補驗、2 筆原件待核，未轉成 source-reviewed 或加進 D10／H494。PPUBS 查 US12414485B2 時遇會話限流（HTTP 碼未知），未再查第二件；EPO 正常入口 403 後停止，三件 Attopsemi PDF 403 另列。A、B、C 整體仍未完成；公司 NVM、目前權利及完整全球法律同族分母仍未知。

舊七件 no-index/check exit1 保留；後續七件 patch 空白檢查 exit0 僅限當時快照與規則，非現況或全 repo clean。本文件工作未執行新測試、Git、網路或全掃；原 main 未動，未發布。

[exclusive-index-batch24-mixed-a-audit.json](exclusive-index-batch24-mixed-a-audit.json) · [exclusive-index-batch24-mixed-b-audit.json](exclusive-index-batch24-mixed-b-audit.json) · [claim-review-batch18-audit.json](claim-review-batch18-audit.json) · [實際集合對帳](<mixed24-claim18-progress-docs-candidate/actual-set-reconciliation.json>) · [證據與限制](<mixed24-claim18-progress-docs-candidate/bounded-context-reconciliation.json>)

---

以下為原文保留的歷史快照；目前狀態以上方時點與實際收據為準。

# 最新進度｜Adesto 來源批次 index-batch23 與 Claim17

截至 2026-11-07T22:17:06.416Z，隔離工作樹已套用並完成局部驗證：**770 筆＝477 筆 legacy＋293 筆 source-reviewed；55 筆具有 ClaimReview**。本輪新增 12 筆書目及 12 筆 ClaimReview，source-reviewed 中仍有 238 筆尚無 ClaimReview；本輪新增書目中尚無 ClaimReview 的為 0 筆。legacy 標籤不代表全部完成深審。

12 份原公報涵蓋多種 NVM，新增中性分組並保留既有 CBRAM 分組；US9734902B2 原印 Adesto／Axon 共同申請人與受讓人完整保留，serial Flash 不硬歸 CBRAM。原資料還原比對一致，僅增加兩處精確 UI 分類登錄。來源契約 24 項及分類 8 項局部檢查通過；初次驗證器介接與 UI 分類失敗及其修正均留存。Claim17 的 12 案原文／雙語及必要附圖經審查，兩項語義修正保留歷史版本；最終獨立 peer 無 Required，3 項限定 gate 測試通過。合併準備曾因歷史 peer-audit 指標不符停止，僅修正衍生引用並保留原 audit；該次尚未執行測試。

實檔對帳 D4301＝746 筆已在正式庫＋14 筆屬 H524 但未在正式庫＋3541 筆兩者皆非；最後一組＝3528 筆尚未由具名帳冊完成處置＋10 筆待決＋3 筆排除，並非已確認專利缺口。H524 仍為 30 筆升級、487 筆不符、6 筆無授權公報及 1 筆歸屬待決，494 筆隔離不變。

本輪實際由 Codex 取源／審查，12 組 HTML／PDF 均 HTTP 200、共 329 頁；全文文字／頁型檢查與列明原圖視讀分別記錄。AGY 原會話 slash 與 form-feed 控制遭平台拒絕，未執行、未重試，控制已停止；沒有新開 AGY 會話或切換額外點數，本輪未核讀新額度。此阻塞不冒稱已解除，Codex 的獨立工作依後續既有授權執行。

Weebit 21 筆 legacy 維持 19 筆原件補驗、2 筆原件待核，不因此轉 source-reviewed 或加入 D10 待決。PPUBS 查 US12414485B2 遇會話限流（HTTP 碼未知），未再查第二件；EPO 正常入口 403 後停止；三件 Attopsemi 舊 403 另列。A–B–C 整體未完成，全公司 NVM、現在所有權及完整全球法律同族分母仍未知；既有同族拓撲不是完整法律家族證明。

舊七項 no-index/check exit1 保留；後來七項 patch 空白檢查 exit0 僅限當時快照與規則，非本輪或全 repo clean。此次文件工作無新測試、Git、網路或全掃描；原 main 未改、未發布。

[Adesto A 書目](exclusive-index-batch23-adesto-a-audit.json) · [Adesto B 書目](exclusive-index-batch23-adesto-b-audit.json) · [Claim17](claim-review-batch17-audit.json) · [實際集合對帳](<adesto23-claim17-progress-docs-candidate/actual-set-reconciliation.json>) · [證據與限制](<adesto23-claim17-progress-docs-candidate/bounded-context-reconciliation.json>)

---

以下原文完整保留為歷史快照；目前狀態以上方時點與實際收據為準。

## 最新已套用進度｜2026-11-07 21:34 UTC｜local-unpublished

兩語正式資料 **758筆＝477筆legacy＋281筆source-reviewed**；**43筆具Claim審查**，另238筆source-reviewed尚無Claim審查。legacy標籤不等於完整深審。本輪來源批次index-batch22新增12筆力旺書目，Claim16再為這12筆逐案補上Claim審查；不是新增24筆，也沒有Tier 1自動晉升。

US7960792B2的依附邊界在套用前修正兩處：Claim4為third source/drain，Claim5為second doped region。原peer-v1無Required結論已撤回並保留，v2經放大原件重讀確認；不能稱第一版全部通過。Claim16三項限定來源／資料保全／雙語呈現測試經verification gate通過，書目與Claim各自實際套用後，兩語資料及7項衍生檔局部檢查亦通過；不等於全套或全站驗收。

D4301實檔對帳：**734正式＋14歷史候選未正式＋3553兩者皆非**；3553＝3540未在具名帳冊結案＋10待決＋3排除，並非確認缺口。H524仍為30升級＋487不匹配＋6無授權公報＋1歸屬待決，隔離494不變。

Weebit維持19筆原件補驗、2筆既有legacy原件待核；補查取得新PDF為0。兩案原Google頁HTML200缺citation_pdf_url；PPUBS查US12414485B2時遇會話限流（HTTP碼未知），未再查第二件；EPO正常入口403後停止。這兩件不加入D的10待決或H494，亦不與Attopsemi三件原PDF403混算。Nantero兩件範圍待決及歷史Adesto歸屬待決保留。

**A、B、C仍未全部完成。** 現有同族展示是10個provider群、86節點、102條active關係及1條proposed關係；25個外國公報節點中3個有PDF參照，不能當完整全球法律家族。公司完整池、NVM適格與現在所有權分母未知。下一批12件Adesto只完成探索選案，尚未原件核實或入庫，不計入目前數字。

真正AGY Flash3.8完成12份原件取源（164頁）及兩案本機第二意見；原始JSON／Markdown保留比較，未直接覆寫獨立核實的正式ClaimReview。4008報告hash唯讀命令的確認曾因未展示當前pending畫面遭自動審查拒絕；刷新並確認相同命令未執行後，原動作僅重試一次，4009 exit0，4010完成且idle無待確認。未改永久權限、模型或額外點數設定。AGY舊baseline不作現況數；截斷摘要不冒充完整原始報告，兩案有界比較確證原稿9項問題，均未採入產品；正式物件在此範圍無Required更動。

舊七no-index/check exit1原樣保留；另七patch空白檢查exit0只限2026-11-07 19:16UTC當時SHA與指定規則，不代表其後修改或全repo clean。本次文件只核對具名來源、集合與歷史尾文，未新增測試、網路、Git或全掃描；原main未改、未發布。

[力旺來源A](exclusive-index-batch22-ememory-a-audit.json) · [力旺來源B](exclusive-index-batch22-ememory-b-audit.json) · [Claim16](claim-review-batch16-audit.json) · [實際集合對帳](<ememory12-claim16-progress-docs-candidate-revision2/actual-set-reconciliation.json>) · [證據、待決與範圍](<ememory12-claim16-progress-docs-candidate-revision2/bounded-context-reconciliation.json>)

---

以下原文完整保留為歷史快照；目前狀態以上方時點及實際收據為準。

## 最新已套用進度｜2026-11-07 20:42 UTC｜local-unpublished

兩語正式資料 **746筆＝477筆legacy＋269筆source-reviewed**；31筆具Claim審查，另238筆source-reviewed尚無Claim審查。legacy不等於完整深審。

本輪來源批次 **index-batch21（CrossBar）新增6筆書目核實記錄，均未新增Claim審查**；Claim15完成既有US7262457B2、US10446213B1兩案，不增加專利數。Weebit03處理9筆既有記錄：4份原件重用、3份新原件補驗、2筆缺原件待核；實際修正7筆共**55欄＝33來源欄＋22窄範圍技術文字欄**。本批新增／source-reviewed升級／Claim增加皆為0。

Weebit三批聯集已涵蓋現組21筆：**19筆原件補驗＋2筆原件待核**，仍為21筆legacy、0筆source-reviewed。US12414485B2、US12406724B2的HTML為200但缺citation_pdf_url，沒有嘗試PDF下載；不是403，也不加入D的10待決或H的494隔離。19筆補驗不等於完整Claim／附圖深審；A1仍為申請文件，Sharp／Rice印載身份不證明Weebit轉讓或授權許可。

D4301實檔對帳：**722正式＋14歷史候選未正式＋3565兩者皆非**；3565＝3552未在具名帳冊結案＋10待決＋3排除，並非確認缺口。H524仍為30升級＋487不匹配＋6無授權公報＋1歸屬待決，隔離494不變。**A、B、C仍未全部完成**；公司／NVM全量、現在所有權與完整全球法律家族分母未知。Nantero兩件範圍待決、另外8件D待決、歷史Adesto及Attopsemi三件舊PDF403保留。

三批實際套用後的兩語資料與7項衍生檔局部檢查均通過。真正AGY Flash3.8本輪取得11份HTML、9份新PDF共138頁，另4份Weebit原件重用；step3923完成後idle無待確認。未加購、切模型或啟用額外點數；摘要含截斷標記，不當完整原始紀錄，取源實績由實際收據與執行log支持。舊七no-index/check exit1保留；另七快照空白檢查exit0只限19:16UTC當時SHA與規則，不代表後續修改或全repo clean。本次文件整理沒有重跑測試、Git、網路或全掃描。

[Claim15](claim-review-batch15-audit.json) · [Weebit03](weebit-legacy-source-batch03-audit.json) · [CrossBar來源](exclusive-index-batch21-crossbar-audit.json) · [實際集合對帳](<weebit03-crossbar21-claim15-progress-docs-candidate/actual-set-reconciliation.json>) · [原件、待決與檢查範圍](<weebit03-crossbar21-claim15-progress-docs-candidate/bounded-context-reconciliation.json>)

---

以下原文完整保留為歷史快照；目前狀態以上方時點及實際收據為準。

## 最新已套用進度｜2026-11-07 20:12 UTC｜local-unpublished

兩語正式資料 **740筆＝477筆legacy＋263筆source-reviewed**；29筆具Claim審查，另234筆source-reviewed尚無Claim審查。legacy不等於已完整深審。

本輪來源批次 **index-batch20（Everspin）新增6筆書目核實記錄，均未新增Claim審查**；Claim14完成既有US7385855B2、US7747926B2兩案，不增加專利數。Weebit02補驗6筆既有記錄，第二版實際修正**46欄＝40來源欄＋6技術文字欄**，新增／source-reviewed升級／Claim增加皆為0。US12033698B2原gate/compliance/cutoff摘要改為來源限定的中立文字；第一版雖通過機械檢查，root發現誤帶依附Claim4/5限制而要求修正，第二版消除後才套用，不能稱首次全部通過。其餘欄位未深審不宣稱已驗證。

Weebit兩批實際聯集12筆補驗仍為legacy；全組仍21筆legacy、0筆source-reviewed。另9筆僅在兩批範圍外，不表示從未查過，也不扣舊四PDF參照來估未驗數；補驗未確立完整Claim／附圖、現在所有權、授權許可狀態或法律家族。

D4301實檔對帳：**716正式＋14歷史候選未正式＋3571兩者皆非**；3571＝3558未在具名帳冊結案＋10待決＋3排除，並非確認缺口。H524仍為30升級＋487不匹配＋6無授權公報＋1歸屬待決，隔離494不變。**A、B、C仍未全部完成**；公司與NVM全量、現在所有權及法律家族分母未知，Nantero兩件範圍待決、另外8件D待決、歷史Adesto與三件legacy PDF403保留。

三批實際套用後的兩語資料與7項衍生檔局部檢查均通過。真正AGY Flash3.8取得12組HTML/PDF、173頁，現idle無確認畫面，未切模型或啟用額外點數。partial prompt引出的recursive handoff搜尋在原生授權前取消，無成功搜尋結果；正常取源修正後單次獲准成功。舊七no-index/check exit1保留；另七快照空白檢查exit0只限19:16 UTC當時SHA與規則，不代表後續修改或全repo clean。本次文件整理沒有重跑測試、Git、網路或全掃描。

[Claim14](claim-review-batch14-audit.json) · [Weebit02](weebit-legacy-source-batch02-audit.json) · [Everspin來源](exclusive-index-batch20-everspin-audit.json) · [實際集合對帳](<weebit02-everspin20-claim14-progress-docs-candidate/actual-set-reconciliation.json>) · [補驗及剩餘範圍](<weebit02-everspin20-claim14-progress-docs-candidate/bounded-context-reconciliation.json>)

---

以下原文完整保留為歷史快照；目前狀態以上方時點及實際收據為準。

## 最新已套用進度｜2026-11-07 19:37 UTC｜local-unpublished

目前兩語正式資料 **734 筆＝477 筆 legacy＋257 筆 source-reviewed**；27 筆具 Claim 審查，另230筆 source-reviewed 尚無 Claim 審查。legacy 標籤不代表已完成深審。

本輪來源批次 **index-batch19（eMemory）新增6筆書目核實記錄，6筆均未新增Claim審查**；Claim13另完成既有 US9548109B2、US7479654B2 兩案審查，不增加專利數。Weebit補驗6筆既有記錄，第二版修正其中3筆、兩語共38個末端欄位，新增／Tier2升級／Claim增加皆為0；仍為21筆legacy、0筆source-reviewed。初版40欄因姓名小字誤讀撤回，原版與撤回證據保留。其餘15筆只是本批範圍外，不以舊四PDF參照再扣除成11筆未驗；補驗也未確立六案的目前所有權、授權許可狀態或完整法律家族。

D4301實檔對帳：**710正式＋14歷史候選且未正式＋3577兩者皆非**；3577＝3564未在具名帳冊結案＋10待決＋3排除，不能稱確認缺口。H524仍為30升級＋487不匹配＋6無授權公報＋1歸屬待決，隔離494不變；完整案號與來源SHA見對帳。

**A、B、C仍未全部完成。** 公司／NVM／現在所有權／完整法律家族分母未知；Nantero兩件範圍待決與另外8件D待決保留，歷史Adesto待決另計，三件legacy PDF403亦保留。本輪真正AGY Flash3.8成功取得12組HTML/PDF（182頁），原文字評估錯誤未採用，獨立來源覆核才作入庫依據；現為idle、無確認畫面，未改模型或額外點數設定，無新的執行層拒絕。

三次實際套用後的兩語資料與7項衍生檔局部檢查均通過。舊七件no-index/check exit1原樣保留；另一次七快照空白檢查exit0僅適用2026-11-07 19:16 UTC當時SHA與指定規則，不代表本輪後續修改或全repo clean。此次文件整理未重跑測試、全掃描、Git或網路。

[eMemory來源](exclusive-index-batch19-ememory-audit.json) · [Claim13](claim-review-batch13-audit.json) · [Weebit補驗](weebit-legacy-source-batch01-audit.json) · [實際集合對帳](<weebit-ememory-claim13-progress-docs-candidate/actual-set-reconciliation.json>) · [補驗、待決與檢查範圍](<weebit-ememory-claim13-progress-docs-candidate/bounded-context-reconciliation.json>)

---

以下原文完整保留，作歷史進度快照；目前狀態以上方日期及實際收據為準。

## 已套用檢查點：Claim11–12 與 來源批次 index-batch18（SST） — 2026-11-07T19:04:26.945375+00:00

**本機未發布：728 件公報＝477 件既有＋251 件來源核實；25 件另有 Claim 1 審查，來源層仍有226件未做此層。** 相對上一檢查點720/243/21，本輪新增 **8 件 SST 書目、4 件既有紀錄的 Claim 審查**。實際路徑為720/243/23 →720/243/25 →728/251/25；最後套用收據20261107T185957Z，套用後檢查19:00:00.071Z通過。沒有 Tier 1 晉升或公司全量結論。

[SST 八案來源](exclusive-index-batch18-sst-audit.json) 共375頁，獨立實視78頁（含56頁零文字頁），8適格、0新增未決、0新增Claim。AGY同一Flash3.8會話先遇受限代理Win10013，後一次正常原生取源取得八組HTML/PDF HTTP200；兩次紀錄分開。原始AGY錯頁、時間欄位及未具更正證據的「USPTO筆誤」說法均保留但未當事實導入。Root回報本批已完成、idle、無待確認畫面。

Claim11新增US8467227B1／US6580642B1；Claim12新增US7445943B2／US9613714B1的Claim層，公報增量0。兩批各一次直接`node --test`的3項局部測試通過；本文件未重跑測試。**4,301＝704 已收錄交集＋14 歷史候選但未收錄＋3583 兩者皆非；3583＝3570 在指定帳冊未定案＋3 排除＋10 未決。** H524＝30＋487＋6＋1、隔離494不變；索引未定案數不是確認缺口。Nantero US7385266B2／US7416993B2追查後仍在原10未決內。Weebit21件legacy／0件來源核實屬後續深度審查的前置工作，不額外加入discovery未決。

Git套用後刷新僅涵蓋10個tracked路徑：`diff --check` exit0、檢查期間bytes未變，僅兩語map有LF→CRLF提示。先前scoped staged diff exit0；7個untracked的no-index/check仍為exit1且未回報whitespace diagnostics，不能稱標準檢查成功或全repo clean。未更改安全設定，精確ACL原因仍未定位。

這是來源批次進度，不代表原路線圖 Stage18 完成；A／B／C仍未完成；公司、NVM、現權利與完整法律同族分母未知，拓撲仍10組／86節點／102邊。[完整集合、ID 與來源 hash](batch18-claim11-12-progress-docs-candidate-revision2/actual-set-reconciliation.json)；[執行與審查證據](batch18-claim11-12-progress-docs-candidate-revision2/bounded-context-reconciliation.json)。本輪無程式變更、全掃描、全套測試或發布；先前三件legacy PDF403限制不變。以下原文件bytes完整保留，僅作歷史檢查點。

---

## 已套用檢查點：Batch16、Claim10 與 Nantero Batch17 — 2026-11-07T18:26:06.077395+00:00

**本機未發布目錄 720 件公報＝477 件既有紀錄＋243 件來源核實紀錄；21 件另有 Claim 1 審查，來源層仍有 222 件未做此層。** 本輪實際收據依序為 708/231/19 → 714/237/19 → 714/237/21 → 720/243/21。新增 Attopsemi 六件與 Nantero 6 件書目；兩件 Claim 審查只加深既有紀錄，未升為 Tier 1。不是公司完整資產或現存有效權利數。

[Attopsemi 來源審查](exclusive-index-batch16-attopsemi-audit.json) 保留六案原始 pending 包，另以官方 039919/0229 七頁契據支持有日期的 Shine C. Chung→Attopsemi 歷史關係。簽署 2016-08-24、登記 2016-09-06；附表只列精確專利號，未列題名、申請號、kind 或另行有效日，相關空值保留。五案原公報僅列發明人，US8848423B2 列申請人及發明人；不改寫為公報印載 Attopsemi 受讓人，也不判定現在所有權。新 exact-number 綁定契約四項局部測試通過，原有兩種綁定路徑保留；原始檔與 36 處英文格式修正紀錄分開封存。

[Nantero 來源審查](exclusive-index-batch17-nantero-audit.json)：真正 AGY Gemini 3.8 Flash 在使用者明確授權後，對原先確定未執行的動作作一次正常原生確認，八份 HTML 與八份 PDF 均 HTTP200、共 214 頁，沒有第二次取源重試。獨立原件審查先判五適格、兩件 NVM 範圍待決、一件歸屬待決；US7402770B2 後由既有官方契據的精確申請號／題名完成歷史歸屬橋接並實際入庫，保留印載 LSI Logic 身分。US7385266B2、US7416993B2 仍未決。AGY 原始硬編日期、錯置題名及範圍意見原樣封存，未直接導入；US7504051B2 以 PDF12 的直接 NRAM 用途證據判定，US7394687B2 保留 PDF52 更正證書的 Ruckes→Rueckes 姓名修正。

精確集合：**4301＝696 已正式收錄交集＋14 歷史候選但未收錄＋3591 兩者皆非；3591＝3578 在指定帳冊未定案＋3 已排除＋10 未決。** 歷史 **524＝30＋487＋6＋1、隔離494** 不變；歷史 Adesto 不重算進 discovery 未決。這些索引未定案筆數不是已證實缺口。詳見 [精確集合與來源雜湊](batch16-17-claim10-progress-docs-candidate/actual-set-reconciliation.json)、[證據狀態與限制](batch16-17-claim10-progress-docs-candidate/bounded-context-reconciliation.json)。

Claim10 新增兩件既有紀錄的獨立 Claim 層：US7245520B2, US9576636B1；完整來源、原文與圖證依各自審查封存。它的三項限定測試以直接 `node --test` 執行一次並通過；Attopsemi 新契約的四項則透過 `verification_gate.py`，兩者不合稱重跑全套。所有先前 708 筆、231 筆來源、19 件 Claim 及 Rice 兩語八欄更正保全。三件既有 Attopsemi 抽樣 US8607019B2／US8804398B2／US8830720B2 的原 PDF 路徑仍為403，未取得原件、未作身分／頁碼裁決，未替代取源；不妨礙其餘獨立工作。

A／B／C 尚未完成。公司、NVM、現權利及完整法律同族分母未知；拓撲維持 10 組 provider index／86 節點／102 邊，三份外國公報來源不等於完整全球同族。Attopsemi 官方單次26件查詢證據已封存，但不當公司分母。各本輪套用後具名 bytes、雙語資料及七項限定產物檢查均通過；本文件只讀取既有結果，未重跑測試。Root 回報 AGY 此八件工作已完成、無待確認畫面，本輪沒有429、額外點數或模型切換。Git 差異格式檢查因既有工作目錄權限錯誤仍未完成，本輪未重試；未跑全專案掃描、全套測試，未發布或推送。

以下完整保留先前文件 bytes，僅作歷史檢查點；早期「AGY 未授權未執行」與「Attopsemi 未入庫」敘述已由本段的新授權及實際套用狀態更新。

---

## 已套用檢查點：Batch14–15、Rice 來源更正與 Claim09 — 2026-11-07T17:49:57.805549+00:00

**正式本機目錄 708 件公報＝477 件既有紀錄＋231 件來源審查紀錄；其中 19 件另有 Claim 1 審查，212 件來源紀錄尚無此層。** 相對前次 695/218/15，新增 eMemory 7 件、CrossBar 6 件，以及既有紀錄的 4 件 Claim 審查。各實際套用收據與局部產物檢查均已保存；未升為 Tier 1，也不把公報數視為有效權利或完整公司資產。

Claim08 為 Kilopass US6671040B2（裝置，PDF27 欄17）與 Sidense US7642138B2（製程，PDF21 欄16）；Claim09 為 Everspin US9679627B2（寫入裝置，PDF32 欄31）與 eMemory US6850442B2（感測放大器，PDF17 欄12）。保留完整逐字稿、原 PDF hash、個別圖證與依附項／實施例界線；Everspin 的子集合須較小且「包括」第二狀態位元，eMemory 控制使感測電壓實質不變，不能改寫為參考電壓不變。原始來源、notes 與先前 Claim 層均保全。

Rice 更正僅涉及兩語共 8 欄：US9129676B2 的來源頁 46→23、US9997705B2 的 52→26，以及明示「公報僅支持印載 Rice 受讓人；Weebit 授權／現權利歸屬未核」的註記。無新增紀錄、Claim、狀態或分組變更。US7190623B2 的 PDF23 更正證書（2007-05-29）修正的是受讓人名稱，不是發明人或轉讓。

定向集合對帳：**4301＝684 已正式收錄交集＋14 歷史候選但未正式收錄＋3603 兩者皆非；3603＝3592 在指定帳冊未定案＋3 已排除＋8 未決。** 新未決 US7020036B2 為 NVM 範圍未立；CrossBar 本批 6 件全部入庫。歷史 524＝30＋487＋6＋1、隔離 494 均不變；歷史 Adesto 不另算第 9 件 discovery 未決。Attopsemi Batch16 六件原始未決來源包仍保留；新取得官方 039919/0229 七頁契據，封面／附表列出六個專利號，第 4 頁轉讓文字支持 Shine C. Chung→Attopsemi 的歷史關係，簽署 2016-08-24、登記 2016-09-06，未另採有效日。附表未列六案題名／申請號，所需精確專利號綁定契約及產品整合尚未完成；此 task 來源覆核新增 0 件，不改上述 8 件或正式數，現權利仍未知。

官方查詢另計：Everspin 廣義名稱查詢 365 顯示／351 已觀察 ID，不是 Everspin Technologies 公司分母；其 8 件 B2 線索為韓國同名公司／軟體主題排除 3 件、原始來源待核 5 件，另 5 組 E/E1 記號待核，均未改寫 4301／524。Weebit 單次官方查詢 17 件＝既有 Google 17 件，現有 Weebit 區 21 件均為 legacy；其查詢證據已隨 Rice 封存。Attopsemi 單次官方 26 件均在 Google 76 及正式區 54 件內；Google 清單中尚未正式收錄的 22 件不是已證實缺口，該查詢包仍為 task 本機封存。

A／B／C 尚未完成；公司、NVM 資產、現權利與完整法律同族分母仍未知。拓撲維持 10 組 provider index／86 節點／102 邊、3 份外國公報來源，非完整全球同族。Claim09 的 3 項局部檢查及 7 份衍生產物檢查通過；Batch15 指定 Git 檢查受工作目錄權限錯誤阻擋，未重試，其他具名 bytes／資料／產物檢查通過，未跑全掃描或全套測試。AGY Nantero13 原生取源批准仍遭自動審查拒絕，確定未執行；沒有新相關授權故未重試或替代取源，非 quota429。

以下完整保留先前文件 bytes，僅作歷史檢查點。詳見本次實際收據及 `batch15-claim09-progress-docs-candidate/actual-set-reconciliation.json`。

---


## 已套用檢查點：Batch13 Everspin 八案（2026-11-07T17:05:37.137Z）

**695 筆公報紀錄＝477 原有＋218 筆來源核實；15 筆另有 Claim 1 審查，來源層仍有203筆未做該層。** 本批僅新增八件 Everspin 書目，既有687筆／210筆來源／15筆Claim完整保留，沒有程式碼或Claim增量。實際套用回執 `20261107T170526Z`，120個允許檔案及七個限定衍生物已核對；這是本機未發布公報數，不是現存有效權利或公司全量。

[本批來源審查](exclusive-index-batch13-everspin-audit.json) 保留145頁文字檢查及33頁影像視讀。US10255216B1 第16頁2019-08-06更正證書將 Sadfar Asghar 訂正為 Safdar Asghar，原名及依據保留；US9870812B2 早期申請續於第2頁，priorityDate留空。新helper的16筆雙語建構通過，舊來源驗證包未改；11個指定檔案差異格式檢查exit0，未跑全套／全站檢查。

精確集合：**4,301＝671已收錄交集＋14歷史但未收錄＋3616兩者皆非；3616＝3606未在指定帳冊終結＋3排除＋7待決。** 歷史524＝30＋487＋6＋1、隔離494不變；Adesto在歷史隔離內，不另算第八件discovery待決。拓撲仍10組／86節點／102邊，三個外國PDF佐證不等於完整法律家族。對帳見 `batch13-progress-docs-candidate/actual-set-reconciliation.json`。

A／B／C尚未全部完成。官方Everspin單一查詢仍僅觀察351／顯示365，14未見；官方八件新B2 lead與五組E／E1記法候選分開，均非本批八案，也未自動收錄。公司、NVM、現權利及完整家族分母未知。eMemory八案仍僅reserved；AGY Nantero13的native動作遭自動審查拒絕後維持停止，無重試或替代取得，並非額度429。

以下保留上一版完整bytes，作為有時點的歷史紀錄。

---

## 已套用檢查點：Batch12 + Claim07（2026-11-07T17:02:00.748795+00:00）

以實際套用收據、局部 post-check 及本目錄對帳為準：雙語各 **687 筆公報紀錄 = 477 原有紀錄 + 210 筆來源核實紀錄**；其中 **15 筆另有 Claim 1 審查**，來源核實層仍有 **195 筆未做 Claim 審查**。本檢查點由 676/199/13 增加 11 筆書目及兩件既有紀錄的 Claim 層，沒有 Tier 1 晉升，也不等同現存有效權利件數。

- Batch12：Sidense 六件、Kilopass 五件收錄；Kilopass `US9530482B2`、`US9899390B2` 為新 `excluded-nvm-scope` outcomes，未收錄。不改寫舊的歷史候選判定。
- Claim07：`US6489202B1` 的製程 Claim 1 位於 PDF p18 欄4至 p19 欄5；保留印載 `slid`、thin/thick CMOS 區、smiling effect、各植入區及 interconnect，Table 1 電壓屬說明書。`US6246634B1` 的裝置 Claim 1 位於 PDF p6 欄5，涵蓋 NVM/volatile arrays、雙 address/data buses 及存取控制；SRAM、third array、parallel operations 不自動移入 Claim 1。
- 兩案原公報都只有 Figure 1（含子圖）及 Figure 2。新契約要求封面印載繪圖頁數、全部繪圖頁、Brief Description、缺少 Figure 3 的明示及原始 PDF/圖像/audit 綁定；不同 sheet 不得重用同一圖像 hash。eMemory 15 張 drawing sheets、SST 兩張，21 個 inventory 圖像綁定均保留實體 bytes。不是虛構第三張圖，也不是僅靠 hash 格式宣稱已視讀。

固定索引精算為 **4,301 = 663 已收錄交集 + 14 歷史但未收錄交集 + 3624 兩者皆非**；最後一組為 **3614 未在指定帳冊終結 + 3 已排除 + 7 待決**。歷史 **524 = 30 + 487 + 6 + 1**、隔離 **494 = 487 + 6 + 1** 不變。七件 discovery 待決與歷史 Adesto 一件分開；ATMI 三件僅歷史歸屬成立、NVM 範圍仍未建立。

全球同族視圖仍為 10 個 provider index groups、86 nodes、102 edges，三份外國原始 PDF 佐證；不是三個完整已核實法律家族。官方單一 `Everspin.AS.` 查詢已由初始六列推進為 **351 個實際 UI 觀察的唯一公報 ID／顯示 365 documents、183 Family ID groups**，仍缺 14 個結果。這是可見列 ID 轉錄檔，不是已下載官方 CSV；未取得完整原始 DOM 存檔。和既存 Google 570 件查詢精確交集為338，官方觀察未在 Google 的13個 ID由八件 B2 lead及五組E/E1記法差異構成；E不可默改E1，八件未核原PDF，早先三件lead是其子集。沒有新增正式公報或改寫4,301／七件待決，不把365、351或183當公司、NVM、現權利或法律家族分母。

A（來源擴充與深度層）、B（後續廠商及全量枚舉）、C（分層說明與同族證據）仍未全部完成；公司總池、有效權利、現權利人及完整家族分母仍未知。Batch13 Codex Everspin 八件取源進行中，eMemory 八件僅保留選種，均未計入本次正式數。AGY Nantero 八件取源遇受限網路 Win10013；正常 native option1 被自動審查依既有「拒絕後停止」指示拒絕，已知 native 未執行。Root 核對可信歷史僅找到信任工作樹、KISS及兩份交接檔的同意，沒有與此操作相關的新證據，因此未重試，也未轉交他人重抓。這不是額度429；其餘獨立工作持續。

驗證依各自精確版本保存：原契約五個局部 checks 通過，新增圖像重用 guard 後兩個受影響 checks 通過；Batch12 新 UI 上只重跑兩案雙語 HTML/Markdown render（通過），不把舊版 UI 的 13 件輸出測試冒稱新版結果。Root 套用前兩次 dry check 因 allowlist 漏列衍生 audit、及誤要求其 bytes 等同未轉路徑原件而停止，當時均未寫入產品；補精確路徑並反轉路徑／保全附註後，科學內容 deepEqual 才通過並正式套用，不宣稱一路首跑成功。整合候選及實際套用的七個衍生物檢查均通過；受影響範圍 Git 差異格式檢查 exit0。 未執行全專案掃描或整套測試，未發布或推送。

證據：`batch12-claim07-progress-docs-candidate/actual-set-reconciliation.json`、`bounded-context-reconciliation.json`、實際 Batch12／Claim07 套用收據，以及 `claim-review-batch07-contract-revision3/manifest.json`。以下是原進度全文的完整 bytes，保留為歷史，不覆寫早期狀態。

---

# Patent Map 最新進度 — Batch11（2026-11-07）

**已實際套用，local-unpublished：676 件公報紀錄＝477 既有＋199 件來源書目核對。** 本批 **660＋eMemory 8＋SST 8＝676**；回執 `20261107T163352Z` 與通過的套用後檢查 `2026-11-07T16:33:54.552Z` 確認340個允許檔案、雙語各676個唯一公報ID、199筆 verified-publications，以及限定7個衍生產物無差異。這是公報紀錄數，含歷史A類授權與再頒公報，不能等同現行有效權利或公司完整專利資產。

另外兩件既有紀錄只新增選配 Claim 1 審查：**11＋2＝13，公報增量0；199件中仍186件沒有此層**。原metadata／notes、來源hash與Tier2保留，未升為完整案卷。見 [Claim06 audit](claim-review-batch06-audit.json)：

- Nantero US7289357B2：PDF28欄14為隔離結構裝置；保留相對電極、固定於支撐的可撓曲奈米管、輸出端、實質相同但相反靜電力與控制電極位置。Claim2才增加低電阻電連通；ring oscillator與NVM壓力測試只是說明書應用，不改寫成Claim1的記憶單元或保持性要求。
- Floadia USRE46203E1：PDF20欄24為裝置項，PMOS第一開關向未選欄施加電荷累積抑制電壓，NMOS第二開關向選定欄施加電荷累積電壓。數值電壓、SONOS／LEE-Flash、小於13nm等不回填Claim1；圖3是讀取實施例。再領證說明見PDF9欄1，Claim1未見增刪排印標記，PDF21欄26的Claim9整項斜體；本次未另讀原8963229公報，不宣稱原Claim逐字未變或判定法律效力。

依正式資料重算：**4,301＝652 正式交集＋14 歷史候選但未正式＋3635 兩者之外**；最後一組＝**3627 尚未在已知overlay結案＋1已排除＋7待決**。見 [精確集合與來源hash](batch11-progress-docs-candidate/actual-set-reconciliation.json)。4,301是既定探索索引，不是可收錄公報清單、已證實NVM缺口或公司總量。本批16件都有原PDF書目／必要範圍證據，沒有新增判定待決。見 [eMemory](exclusive-index-batch11-ememory-audit.json) 與 [SST](exclusive-index-batch11-sst-audit.json)；採中性NVM分組，不由公司名稱推定NeoBit或SuperFlash產品。eMemory收據的原始createdOn沒有時區，抓取日期依逐筆明示UTC時戳，不擅自重解原欄位；書目審查不等於全案Claim分析。

**七件discovery待決不變：** ATMI US5872422A／US5973444A／US6445006B1、US7164744B2／US7265575B2待NVM範圍；US7120047B2待所有權橋接；Floadia US12598743B2待原始公報PDF。歷史 **524＝30晉升＋487錯配＋6官方無授權通知＋1歸屬待決；隔離494＝487＋6＋1＝370＋124** 不變。Adesto US6985378B2已在494內，不能重算為第八件discovery待決；Axon→Adesto橋接、封面／下載頁數差異與既有SEC403限制仍保留。

**外國PDF佐證已達3個既有節點；圖仍為10組provider索引／86節點／102邊。** [Family02](family-evidence-batch02-publications.json) 的30檔已於16:22:50Z套用並通過檢查，新增佐證EP1094329A3，並保留EP3293756B1與WO2017104505A1。A3是書目頁、歐洲檢索報告及「被引用文獻」同族附表，非授權或完整說明書；印載申請人MOTOROLA、代表人欄Freescale及既有Everspin分組不能當所有權橋接，引用附表不能擴充本案拓撲。三個PDF佐證不等於三個已驗法律家族；美國紀錄與已核實法律家族增量均0。

**官方枚舉可行性已有一次成功查詢，仍非完整清單。** 16:25:48Z正常USPTO Patent Public Search，以 `Everspin.AS.`、USPAT only查詢，顯示**365 documents／183個Family ID顯示群組**；只保存最初可見6列，未展開群組、翻頁或完整匯出。183不是已核實法律家族數；365與Google限定查詢570的口徑未對齊，不用差值推算漏案。見 [固定研究報告](official-us-enumeration-feasibility/feasibility-report.md)。公司授權、目前持有、NVM適格及法律家族分母仍null。

其中 **US12787654B2／US12775404B2／US12765269B2** 是官方可見而Google570未含的三個新線索，**尚待原PDF與適格核對、未收錄**。定向比對也確認三者不在正式676、4,301或H524；它們另列為官方線索，不擅自擴充4,301或改寫上述七件判定待決。見 [官方線索與拓撲對帳](batch11-progress-docs-candidate/bounded-context-reconciliation.json)。本次官方路徑未登入、建帳、使用憑證或API；ODP需帳號／API key的限制保留，未繞過。

Claim06的3項限定來源契約／原欄位保全／雙語渲染檢查全通過；不是全專案或全站驗收。沒有完整掃描或整套測試；另有10個具名受影響檔案的Git差異格式檢查exit 0，僅兩份map的LF／CRLF提示。現行執行仍為Codex既有點數與真正AGY Gemini 3.8 Flash協作、root唯一產品寫入者；Claude／API資金及有效花費上限未確認，未啟用該路徑、未加購或改帳號設定。

**A／B／C尚未整體完成。** 剩餘包含可重現的公司／NVM清單與口徑對齊、186件來源紀錄的選配Claim深度、七件具名待決及三個新官方線索、歷史Adesto歸屬、現行權利與完整全球同族，以及適用的交付驗收。Batch12 Kilopass 7／Sidense 6正進行來源研究，**尚未計入676／199／13**。README導引保持；本次只追加兩份最新prefix並完整保留原bytes，沒有發布、推送、合併或重置。

---

## 歷史快照（原始位元組完整保留；數量與狀態各有其時點）

# Patent Map 最新進度 — Batch10（2026-11-07）

**已實際套用，local-unpublished：660 件公報紀錄＝477 既有＋183 件來源書目核對。** 本批 **650＋Attopsemi 1＋Floadia 再頒公報 1＋Nantero 8＝660**。回執 `20261107T161138Z` 與套用後檢查 `2026-11-07T16:11:41.663Z` 確認680個允許檔案、雙語各660個唯一公報ID、183筆 verified-publications，限定7個衍生產物無差異。這是公報／紀錄數，**不是目前有效權利或公司完整資產件數**。

另外兩件既有紀錄僅增選配 Claim 1 審查：**9＋2＝11，公報增量0；183件中仍172件沒有此層**。兩案維持Tier2，未改原metadata／notes，未升完整案卷。見 [Claim05 audit](claim-review-batch05-audit.json)：

- Everspin US7502253B2（PDF8欄7–8）：正交的是 keeper／free layer 的異向性，不自動等於磁化向量正交；降低切換電流屬 Claim7／獨立Claim10，不能補進Claim1。contiguous 的法律解釋未判定，圖4位元標籤與正文差異保留。
- CrossBar US8394670B2（PDF14欄8）：Claim1是製造方法，保留 n− metal oxide／p+ SiGe、非晶矽電阻切換層及與其實體／電性接觸的活性金屬；不把ZnO、Ag或溫度例示當成Claim1明文限制。Claim6／7的PVD前置詞問題原樣保留；圖1–3僅對齊早期步驟，後續結構另由補充附圖支援。

精確集合為 **4,301＝636 正式交集＋14 歷史候選但未正式＋3651 兩者之外**；最後一組＝**3643 尚未在已知overlay結案＋1已排除＋7待決**。見 [具名集合與來源hash](batch10-progress-docs-candidate/actual-set-reconciliation.json)。4,301仍只是探索索引；選種、瀏覽器命中與待決研究不等於可收錄公報或已證實NVM缺口。

**新增待決僅 Floadia US12598743B2，未收錄。** 入口HTML雖HTTP200，卻無citation_pdf_url；已觀察的Espacenet入口無法由web工具存取，沒有原PDF bytes或可視讀首頁。保留 pending-original-publication-pdf，不捏造hash、不用縮圖／HTML代替公報，也不判為錯案。原六件discovery待決不變：ATMI US5872422A／US5973444A／US6445006B1與US7164744B2／US7265575B2待NVM範圍，US7120047B2待真正所有權橋接。歷史 **524＝30晉升＋487錯配＋6官方無授權通知＋1歸屬待決；隔離494＝487＋6＋1＝370＋124** 不變。Adesto US6985378B2已在494內，不重複加入七件discovery待決；歷史橋接／頁數差異與SEC403限制仍保留。

本批來源及中性分組：

- [Attopsemi audit](exclusive-index-batch10-attopsemi-audit.json)：US9548109B2首頁分別列Shine C. Chung為申請人／唯一發明人、Attopsemi為受讓人。FinFET selector及多種電阻記憶體屬廣義NVM，不硬映射I-fuse或只限OTP；續案鏈跨第1–2頁，priorityDate保持null並保留原觀察。
- [Floadia audit](exclusive-index-batch10-floadia-audit.json)：USRE46203E1保留印載E／索引E1、2016-11-15再頒日與原案8963229的2015-02-24授權日；原PCT Filed 2012-09-18與§371日期2014-02-19分列。只建中性NVM公報群，不宣稱LEE-Flash產品；原案與再頒案不能當互不相關權利加總。
- [Nantero audit](exclusive-index-batch10-nantero-audit.json)：八件均採納，4件NRAM、4件一般NVM。US7294877B2第36頁、2008-05-20更正證書修正Claim8的裝置面積為約4F²；這是從屬權利項更正，不是本案Claim1已完成或性能經驗證。381頁完成結構／頁首檢查，29頁作完整頁面尺度的實際詳細視讀，不能稱381頁完整內容分析。Nantero 的來源採已凍結獨立視讀結果；AGY 文字覆核若另有交付，須另讀其差異與範圍，不能視為第二次影像審查。

**同族原件佐證已另外套用，不再只是待整合研究。** 15:56批次42檔為既有EP3293756B1／WO2017104505A1兩節點補上原公報PDF書目佐證；圖仍 **10組provider索引／86節點／102邊**，正式美國公報增量0、已核實法律家族增量0。EP為區域授權公報，WO為國際申請公開，不能當各國有效權利；完整全球同族、等同Claim範圍、現權利仍未知。見 [外國公報佐證](family-evidence-batch01-publications.json)。

**查詢枚舉批次亦已套用37檔，沒有新增公報。** Everspin570個／6頁、CrossBar256個／3頁是限定美國GRANT查詢池，九頁ID順序與原快照一致；沒有日期／NVM限制，也沒有遍查所有名稱。不能當官方公司授權總量、NVM適格總量或目前持有件數。4,301 ID集合不變，僅新增來源與重現紀錄；三項公司／NVM／現持有分母仍null。見 [枚舉報告](inventory-enumeration-batch01/enumeration-provenance-report.md)，其既有ledger補充原bytes在下方保留。

新增中性分組UI與Claim05各有3項局部檢查通過；來源builder結果各自保存，未執行全掃描或整套測試。另有本批限定 Git 差異格式檢查 exit 0；不是全站驗收。 現行授權仍為Codex既有點數與真正AGY Gemini 3.8 Flash協作，root唯一產品寫入者；Claude／API餘額及花費上限未確認，未改用該付費路徑、未加購或改帳號設定。

**A／B／C尚未整體完成。** 尚需有界公司／NVM枚舉、172件資料的選配Claim深度、具名待決、現在權利與完整家族，以及既有授權內的交付驗收。Batch11已開始選源：eMemory待AGY來源作業、SST由Codex來源審查，**尚未計入660／183／11**。README既有精確進度導引不改。本次文件只加新prefix並保留兩份原文件全部bytes，沒有發布、推送、合併或重置。

---

## 歷史快照（原始位元組完整保留；數量與狀態各有其時點）

# Patent Map 查詢枚舉補充（2026-11-07）

本節只更新公開索引查詢的來源與重現紀錄，不變更公報收錄、Claim 1、同族或公司揭露數量。既有進度與各階段快照接續保留。

**Everspin 570 個唯一公報 ID／6 頁；CrossBar 256 個／3 頁，均為限定查詢的美國 GRANT 索引池。** 2026-11-07 15:46–15:47 UTC 以正常瀏覽器逐頁重查，九頁完整 ID 順序與 2026-11-06 快照完全一致；首頁顯示以 Publication 去重，尾頁下一頁不可見。查詢未限制日期或 NVM 範圍，亦未補查其他名稱。

這些數字只能描述所列查詢，**不是完整公司專利池、已確認 NVM 授權、目前所有權、有效權利或覆蓋率分母**。Everspin 原始快照有 300 筆缺題名／可見受讓人；歷史 A 種類不能當作 A1 申請案排除，E1 再公告亦須保留個別關係。公司揭露與未知分母仍維持原口徑。

查詢、完整 ID、日期、來源 hash、原始異常旗標、官方說明及下一步界限見 [枚舉稽核報告](inventory-enumeration-batch01/enumeration-provenance-report.md)、[機器可讀證據](inventory-enumeration-batch01/enumeration-provenance-report.json)、[原始27檔 manifest](inventory-enumeration-batch01/source-delivery-manifest.json)。九頁逐筆對帳與三份既有 TSV 核對通過；沒有執行全專案掃描或整套測試。

後續仍須明訂統計單位與截止日、取得官方授權公報枚舉、核對名稱與歷史轉讓、逐案判斷 NVM 範圍。A、B、C 並未因此結案。

---

# Patent Map 最新進度 — Batch09（2026-11-07）

**已實際套用，local-unpublished：650 件＝477 既有＋173 件來源書目核對。** 本批為 **626＋Everspin 8＋CrossBar 8＋Nantero 8＝650**；回執 `20261107T154533Z` 及套用後檢查 `2026-11-07T15:45:36.511Z` 確認 455 個允許檔案、雙語各 650 個唯一案號、173 筆 verified-publications，以及 7 個限定衍生產物無差異。限定 Git 差異檢查 exit 0，只有 LF／CRLF 提示；未執行完整掃描或整套測試。

另外對三件既有紀錄新增 Claim 1 審查：**6＋3＝9，公報增量 0**。173 件來源書目資料中仍有 **164 件沒有這個選配審查層**；書目核對不是完整技術案卷。見 [Claim audit](claim-review-batch04-audit.json)：US9818478B2（PDF41欄23）、US10373967B2（PDF41欄36至PDF42欄37）、US8026574B2（PDF31欄23–24）。root 另行視讀了四張 Claim 原頁；三項來源／保全／雙語渲染局部檢查通過，第一次渲染樣本缺少既有上峰規則要求的第二筆紀錄，補留未改的同廠紀錄後通過，沒有放寬產品規則。

三案保留明確界線：Floadia 比較基板到各 gate-insulating film 下表面的**底層絕緣層厚度**，不是該膜自身厚度、電極高度或 Hfin/Wfin；Attopsemi 保留 generic PRE、兩層以上、共享／耦合 PRE 及穿過第二導線的延伸，不強加 i-fuse／OTP；Sidense 保留複數 dimensions 與 i nm，矩形／三角形屬從屬項。Attopsemi 圖1–2與 Sidense 圖1–3是先前技術，補充附圖與實施例另標界線。**只新增 claimReview，不改原 metadata／notes，不升 Tier 1**；現行權利、產品對應及完整同族仍未知。

依實際 ID 重算：**4,301＝626 正式收錄交集＋14 歷史候選但未正式＋3661 兩者之外**；最後一組＝**3654 尚未在已知 overlay 結案＋1 已排除＋6 待決**。見 [可重現集合與來源 hash](batch09-progress-docs-candidate/actual-set-reconciliation.json)。這是探索工作集合，不是公司完整專利池、可收錄清單或已證實 NVM 缺口。

歷史 **524＝30 晉升＋487 錯配＋6 官方無授權通知＋1 歸屬待決**，隔離 **494＝487＋6＋1＝370＋124**，均未改動。六件 discovery 待決保持：ATMI US5872422A／US5973444A／US6445006B1（NVM 範圍）、US7120047B2（真正所有權橋接）、US7164744B2／US7265575B2（NVM 範圍）。歷史 Adesto US6985378B2 已在 494 內；Axon→Adesto 橋接及封面3頁／下載2頁差異仍未解，先前 SEC 403 限制保留。授權、擔保及解除文件不當作所有權取得證據。

本批三份來源 audit 保留書目、更正與未解差異：

- [Everspin](exclusive-index-batch09-everspin-audit.json)：US9552863B1 的臨時案號首頁為 62/058,539，正文第8頁為 61/058,539，日期同為2014-10-01；原樣分列，不裁定家族身分或法律優先權。申請人、印載受讓人各依原件記錄。
- [CrossBar](exclusive-index-batch09-crossbar-audit.json)：US8619459B1 第24頁、2015-12-22 更正正文臨時案號及日期，首頁不一致另存；US8659933B2 第26頁、2016-01-12 更正 HERETO→HETERO，使用更正題名並保留原印載與證書。書目更正不等於全案 Claim 重析。
- [Nantero](exclusive-index-batch09-nantero-audit.json)：US7268044B2 申請號採視讀的 **11/541,834**；AGY 文字曾誤讀為 11/541,534。US7274064B2 第193頁影像更正證書（2008-03-18）將 Nanatero 改為 Nantero，不能當轉讓。US7274078B2 第1／30頁關聯案日期衝突及首頁鏈內自我重複保留，priorityDate 為 null。[AGY對照](index-batch09-nantero-independent/agy-comparison.json) 是文字覆核，不能替代獨立影像審查；本批仍採納8件，其中5件NRAM、3件中性NVM，無新增待決。

同族圖沿先前觀察有 **86 節點／102 邊、10 組 provider 索引**；另行進行的外國節點研究 overlay **不含於本檢查點、不計新增已核實家族**。圖中關係不代表完整跨國同族、每項權利的優先權或現行權利；公司分母與完整家族仍 UNKNOWN。

現行授權允許 **Codex 既有點數與真正 AGY Gemini 3.8 Flash 平行協作**，root 為唯一產品寫入者，舊交接的 AGY-only 限制不覆蓋此後續授權。[本輪帳務唯讀檢查](billing-check-batch09/status.json) 尚不能確認 Claude／API 餘額、方案額度或有效花費上限，因此沒有 Claude／API 模型呼叫或 canary；登入成功與 CLI 預算旗標不等於額度證明。未加購或改付款／帳號設定。

**A／B／C 尚未整體完成。** 剩餘為有界可重現的公司／NVM 清單、164件尚無本次 Claim 層的資料、具名待決、現行權利與完整全球同族及既有授權內驗收。不得用4,301索引或舊數字目標計覆蓋率。文件只追加此檢查點並完整保留原bytes；沒有發布、推送、合併或重置原工作樹。

---

## 歷史快照（以下原始位元組完整保留；數量與狀態各有其時點）

# Patent Map 最新進度 — Batch08（2026-11-07）

**已實際套用，local-unpublished。** Batch08 回執 `20261107T152046Z` 與通過的套用後檢查 `2026-11-07T15:20:58.528Z`，確認 288 個允許範圍檔案、雙語各 626 個唯一案號、149 筆 verified-publications，以及 7 個限定衍生產物無差異。限定 Git 差異格式檢查 exit 0，只有 LF／CRLF 提示；未執行完整掃描或整套測試。

**581 → 604 → 626：Batch07 新增 23 件，Batch08 新增 eMemory 8、SST 8、Nantero 6，共再增 22 件；兩批合計新增 45 件。626＝477 件既有案卷＋149 件完成來源書目核對的資料。** Claim 1 審查另由原有 3 件加上 Batch07 的 3 件，維持 6 件；Batch08 沒有新增 Claim 審查。149 件來源核對資料中仍有 **143 件沒有這個選配審查層**。書目核對、Claim 1 審查與完整深度案卷不可混為一談。

依實際資料重新計算的精確 ID 集合：**4,301＝602 已在正式收錄集合＋14 屬歷史候選但尚未在正式集合＋3685 兩者之外**；最後一組＝**3678 尚未在這些 overlay 帳冊結案＋1 已排除＋6 待決**。可重現集合、定義與來源 hash 見 [本次對帳](batch08-progress-docs-candidate/actual-set-reconciliation.json)。這是探索工作集合，不是完整公司專利池、可直接收錄清單、已證實 NVM 缺口，或沒有更早研究的證明。

歷史候選保持 **524＝30 已升級＋487 錯配／不歸屬＋6 官方無授權通知＋1 歸屬待決**；隔離 **494＝487＋6＋1＝370＋124**，本批沒有改動。Discovery 待決由 4 件變 6 件：ATMI 的 US5872422A／US5973444A／US6445006B1 仍待 NVM 關聯；US7120047B2 仍待歸屬橋接；新增 US7164744B2／US7265575B2 的奈米管驅動電路有印載 Nantero 受讓人，但本次證據尚不足建立 NVM 範圍，因此沒有收錄。歷史 Adesto US6985378B2 留在 494 之內；Axon→Adesto 橋接及封面 3 頁／下載 2 頁差異仍未解決。

本批的來源差異保留在 [eMemory audit](exclusive-index-batch08-ememory-audit.json)、[SST audit](exclusive-index-batch08-sst-audit.json) 及 [Nantero audit](exclusive-index-batch08-nantero-audit.json)：

- eMemory US6847087B2 是申請 10/065,591 的授權公報；US6888190B2 第 1／31 頁卻將同一 CIP 母案印為「now abandoned」。兩項印載觀察與雙語來源註記均保留，不自行裁定母案或現行法律狀態。這是一組涉及兩件文件的未解來源差異。
- SST US5045488A 與 US5067108A 均在第 16 頁附更正證書，日期分別為 1993-11-30、1993-06-22；正文、閘極編號及前者方程式更正影像已保留，未據此宣稱權利項完成重析。八件維持舊式 A 授權種類。US5369609A 的 Other Publications 引用不當作母案或優先權。
- Nantero US7245520B2 第 10 頁、2007-12-04 更正證書將首頁 Thomas Ruckes 更正為 Thomas Rueckes，雙語資料明確保存更正來源。US7264990B2 保留印載續案鏈及日期，不升格為法律優先權或完整同族結論。US7167026B2 的一般 NVM／三態電路歸類保持中性，不指定商業 NRAM 產品。

[AGY 最終對照](index-batch08-nantero-independent/agy-comparison.json) 的 8 件核心書目與檔案指紋一致，但 AGY 未完整寫出上述發明人更正文字／日期，且遺漏 US7264990B2 的印載關聯鏈；採用已凍結的獨立視讀結果。兩件驅動電路維持 NVM 範圍待決。公報印載受讓人不是讓與登記證明，AGY 文字對照也不是第二次獨立影像審查。

US7120047B2 的官方個案追查已補上歷史授權關聯，**收錄增量仍為 0**：21411/0337 原件第 12 頁列出本案號、授權日與完整題名，第 7–11 頁是 Nantero 對 Lockheed Martin 的限定用途授權及簽署頁。另兩份官方文件是擔保與擔保解除；三份檔案已核對真實 SHA256、位元組及 19／51／15 頁數，只有授權文件完成本次實質視讀。授權、擔保、解除不能填入所有權取得契約；首頁仍為 (76) 發明人、未列受讓人。共 85 頁空文字層使自動關鍵字陰性不具排除力。仍需與申請 10/693,241 直接連結的發明人→Nantero 或其他真正所有權橋；本次未找到不代表從未讓與。見 [獨立追查](nantero-7120047-attribution-followup/independent-followup-review.json)。

**A、B、C 仍未整體完成。** 剩餘包括可重現的公司／NVM 清單枚舉、143 件來源書目資料尚無本次 Claim 1 審查層、待決關聯與歸屬、現行權利與全球同族，以及既有授權範圍內的交付驗收。完整公司分母及未核實欄位保持 UNKNOWN，不用 4,301 探索索引或舊數量目標計算覆蓋率。root 為唯一產品寫入者；本候選只新增此檢查點文字並逐位元組保留既有文件，沒有發布、推送、合併或重置原工作樹。

---

## 歷史快照（以下原始位元組完整保留；數量與狀態各有其時點）

# Patent Map 最新進度 — Batch07（2026-11-07）

**已實際套用，local-unpublished。** Batch07 收據記錄 `20261107T145542Z`；套用後檢查 `2026-11-07T14:55:52.689Z` 已通過，涵蓋 306 個允許檔案與限定衍生物。

**581＋eMemory 8＋SST 8＋Nantero 7＝604＝原有477＋書目核實127。** 本輪新增23件書目；另外三件既有紀錄僅加 Claim 1 審查，不增加專利數、不改原metadata或notes。Claim 審查共6件，127件來源核實中仍121件沒有該層；這不代表六件已升Tier1或全案完成。新三件為 US6501685B2（p9 cols5–6）、US6285598B1（p17 col13）、US6944054B2（p8 col8），見[逐要素與圖文audit](claim-review-batch03-audit.json)。實施例、從屬項與Claim1分開；力旺及SST圖1–2明列先前技術。

完整ID集合：**4,301＝580正式交集＋14歷史候選但不在正式庫＋3707兩者之外**；最後一組＝**3702尚未在這些overlay結案＋1已排除＋4待決**。見[可重現集合與來源hash](batch07-progress-docs-candidate/actual-set-reconciliation.json)。這是工作集合，不能當已確認NVM缺口、完整公司資產或無先前研究的證明。

歷史候選保持 **524＝30晉升＋487錯配＋6官方無授權通知＋1歸屬待決；隔離494＝487＋6＋1＝370＋124**。未決事項分開保留：

- Discovery ATMI三件 US5872422A／US5973444A／US6445006B1：歷史歸屬已有證據，NVM關聯尚未建立，0晉升。
- Discovery US7120047B2：本輪來源審查保留歸屬待核，未收錄。截至本檢查點官方查詢準備尚未完成，沒有可據以改判的本輪結果；後續須依新證據及實際整合收據追加更新，不能預先晉升。
- 歷史 Adesto US6985378B2：仍在494內；本輪其他官方／公司公開來源查核未建立Axon→Adesto橋接，0晉升。本輪官方重取仍是相同2頁PDF，封面卻列3頁；該差異及先前SEC原始HTML HTTP403限制保留，不等同不存在轉讓。

AGY文字覆核與獨立視讀的8組核心書目／PDF指紋一致，但AGY漏記US7112493B2 p186更正證書、未完整記錄US7161218B2 p93–94日期及圖32B替換，且(76)發明人欄不能證明US7120047B2在授權時「未轉讓」或現權利人。US7138832B2維持NVM測試周邊範圍。正式資料採保留上述證據的獨立凍結review，23件收錄數不變；[覆核差異](index-batch07-nantero-independent/agy-comparison.json)不是第二次獨立圖片核實。

LSI兩件先前已依特定歷史契據收錄；維持印載LSI及保留license的界線，不推導現權利人、無負擔或完整權利鏈。Nantero本輪不同材料／機制按原件區分，不將generic NVM記成CNT產品。

**A／B／C仍未整體完成。** 尚需有範圍且可重現的全公司／NVM枚舉、更多Claim深度、未決歸屬與技術範圍、現在權利／完整全球同族，以及符合既有授權的交付驗收。公司池、有效權利與完整家族分母仍UNKNOWN；不能用4,301索引或舊748／1,000目標算覆蓋率。本輪僅局部驗證與具名集合對帳；[限定Git差異檢查](index-batch07-scoped-diff-check.json)另保存。未做全掃描、整套測試、發布或合併。原main與其他工作樹不重置。

---

## 歷史快照（以下逐位元組保留；數量、執行者與狀態僅代表各自時間點）

# Patent Map 目前交付節點 — LSI 兩案已依歷史轉讓證據納入（2026-11-07 14:29 UTC）

**隔離工作樹目前 581 件＝原有 477＋公報書目核實 104，local-unpublished。** 實際序列為 **557＋Batch04 14＋SST Batch05 8＋LSI Batch06 2＝581**。LSI 兩個 B1 公報 US6955937B1、US6969651B1 已於 **14:29:18 UTC** 套用，依[實際收據](index-batch06-apply-receipt.json)、[套用後限定核對](index-batch06-post-apply-check.json)及[新歷史歸屬 overlay](discovery-attribution-followup-batch06-lsi-nantero.json)確認；這些是本機資料收錄，不代表已發布、合併或推送。

**104 件書目核實資料中，3 件另有有界 Claim 1 文本／附圖審查，101 件尚無此層。** 三件仍是 YMC US12755787B2、CrossBar US8274812B2、Everspin US8976610B2，維持 Tier 2；LSI 新增僅書目與特定歷史歸屬。不能稱 104 件完整技術案卷，也不能推論原有 477 件的審查深度。Claim 1、實施例、權利狀態與所有權分層記錄。

本次 LSI 判定有三個節點：官方精確案號 raw responses 已取得（HTTP 200、每案 4 筆）；原始契據已獨立視讀；兩案才依實際收據納入。21450/0389 p3／p4 的條款與逐案清單、20930/0839 Exhibit A p10 支持歷史 **LSI→Nantero**。首頁受讓人仍為 **LSI Logic Corporation**。較早協議 effective date 2008-04-22 與 LSI 實簽 04-29 分開保留；文件明列 LSI 保留授權及既有第三方 licenses，**不能稱無負擔、完全排他或目前權利人已核實**。Nantero→Lockheed 的 LICENSE 不當作所有權轉移。完整鏈與全部授權條款仍未核定，原 Batch04 audit 作歷史來源保留。

按完整公報 ID 重算：**4,301＝557 正式庫交集＋14 歷史候選但未正式＋3,730 兩者之外**；後者為 **3,726 尚未在這些批次 overlay 結案＋1 已排除＋3 NVM 範圍待核**。兩案 LSI 是由原 discovery 未決轉為正式收錄，並非修改歷史候選 cohort。[實際集合與來源 hash](final-delivery-progress-docs-candidate/actual-set-reconciliation.json)可重算以上關係；剩餘索引不是已證實缺口、可新增授權或沒有其他歷史研究的證明。

歷史候選仍為 **524＝30 晉升＋487 錯配＋6 官方無授權通知＋1 歸屬待核**；隔離 **494＝487＋6＋1＝370＋124**。具名未決分兩個集合：

- **Discovery 的 ATMI 3 案** US5872422A、US5973444A、US6445006B1：特定 ATMI→Nantero 歷史轉讓已獲證據，但直接／周邊 NVM 關聯仍未建立；0 晉升，不加到歷史 524／494。見 [ATMI audit](attribution-followup-batch04-atmi.json)。
- **歷史 cohort 的 Adesto US6985378B2**：仍在 494 內；Axon→Adesto 橋接及封面 3 頁／實檔 2 頁差異未解，0 晉升。先前 SEC 原始 HTML 的 HTTP 403 限制保留，未繞過或冒稱存得原件。見 [Adesto audit](attribution-followup-batch04-adesto.json)。

**A／B／C 尚未整體完成。** 尚需有邊界、可重現的公司公報枚舉／NVM 適格判定，101 件書目層的 Claim 1 深度、上述實質未決證據、現所有權／有效權利與完整跨國同族，以及依現行授權規則完成後續驗收與交付。公司全量、有效權利與完整全球家族分母均 **UNKNOWN**，不得以探索索引或舊 748／1,000 目標計覆蓋率。

14:29:20 UTC 套用後限定檢查記錄 **62 檔 bytes、雙語 581／104／Claim 3、7 個衍生檔 `changed: []`**；[root 核對](index-batch06-root-verification.json)亦通過。這不是全站／整套驗收；文件更新沒有另跑建置、測試或全專案掃描。依 root 本次會話觀察，實際 AGY Flash 3.8 的 session 17851 已在 step 3260 回覆 DONE、目前 idle，無待執行 command，`useG1Credits=false`。先前 API 準備解析錯誤是在執行前修正，不能記成官方查無資料。保留 main、其他工作樹及未提交內容，不重跑已成功的套用程序。

---

## 歷史快照（以下原文逐位元組保留；數字、執行者及狀態僅代表各自紀錄時點）

# Patent Map 目前進度 — Batch04 與三件 Claim 1 審查（2026-11-07）

**已於 2026-11-07 14:07:05 UTC 套用隔離工作樹，local-unpublished：571 件＝原有 477＋公報書目核實 94。** 本批實際新增 eMemory 8＋Nantero 6＝14 件（557→571）；[實際收據](index-batch04-apply-receipt.json)與[套用後限定核對](index-batch04-post-apply-check.json)已確認。尚未發布、合併或推送。

書目核實 94 件中，**3 件**另有有界 Claim 1 文本／附圖審查：YMC US12755787B2、CrossBar US8274812B2、Everspin US8976610B2；其餘 **91 件**未具此審查層。新增的兩件 Claim 導讀已於 13:59:20 UTC 套用，公報件數增加 0。三件仍是 Tier 2，不是完整案卷技術分析，也不代表原有 477 件的審查深度。CrossBar Claim 1 在 PDF p14／col11，Everspin 在 p12／col12；原文、逐特徵與實施例界線見 [Claim audit](claim-review-batch02-audit.json)。

按完整公報 ID（含 kind）定向重算：**4,301＝547 正式庫交集＋14 歷史候選但未正式＋3,740 兩者之外**；後者為 **3,734 尚未在這些批次 overlay 結案＋1 已排除＋5 未決**。這是工作集合，不是已證實缺口或可新增授權數；也不表示其他地方沒有先前研究。[實際集合對帳與來源 hash](batch04-progress-docs-candidate/actual-set-reconciliation.json)可重算上述關係。下一批 SST 8 件仍在來源研究，**未計入 571／94**。

歷史候選帳不變：**524＝30 晉升＋487 錯配＋6 官方無授權通知＋1 歸屬待核**；隔離 **494＝487＋6＋1＝370＋124**。新索引 follow-up 是另一組工作紀錄，不加到 524 或 494：

- **ATMI 3 案** US5872422A、US5973444A、US6445006B1：官方 21838/0288 文書支持 2008 年 ATMI→Nantero 特定歷史轉讓，首頁 ATMI 身分保留；仍未建立直接或周邊 NVM 關聯，**0 晉升**。不再稱為「完全沒有 Nantero 歸屬證據」。見 [ATMI audit](attribution-followup-batch04-atmi.json)。
- **LSI 2 案** US6955937B1、US6969651B1：已有 NVM 技術關聯，首頁列 LSI Logic Corporation；Nantero 歸屬／轉讓未立，維持 pending，未入正式庫。與 ATMI 3 案合計為 overlay 的 **5 件具名未決**。見 [Nantero 8 案 audit](exclusive-index-batch04-nantero-audit.json)。
- **Adesto US6985378B2**：仍是歷史 494 的子集。新取回上游文書不等於 Axon→Adesto 證據；該橋接仍缺，Axon 文書封面 3 頁／實際 2 頁差異仍未解，**0 晉升**。一項 SEC 原始 HTML 下載遇 HTTP 403，未繞過或冒稱已保存原件；這不阻止其他獨立研究。見 [Adesto audit](attribution-followup-batch04-adesto.json)。

**A／B／C 均尚未整體完成。** A 尚需有範圍、可重現的公司公報枚舉及逐案來源／NVM 判定；B 尚需更多 Claim 1 深度、現所有權、有效權利與跨國同族證據；C 持續維護分層及集合對帳，交付前驗收與發布依仍有效的授權／確認規則辦理。公司完整專利池、指定法域有效權利及完整全球家族分母均為 **UNKNOWN**；不得以搜尋命中或舊 748／1,000 目標計算覆蓋率。歷史轉讓、技術關聯與現所有權是不同證據層。

本次 Claim 新增的 **3 項局部契約／保全／雙語渲染測試首輪皆通過**，不是重跑先前 38 案或整套測試。Batch04 套用後於 14:07:07 UTC 核對 220 個允許檔案 bytes、實際雙語 571／94／Claim 3，限定 7 個衍生檔 `changed: []`。這些是限定驗證，未宣稱全站驗收。本文件更新只讀指定來源與核對原文保全，未另跑建置、測試或全專案掃描。來源另見 [eMemory 8 案 audit](exclusive-index-batch04-ememory-audit.json)及[書目帳冊](verified-publications.json)。原 main、其他分支與工作樹不重置，未核實資料不可發布。

---

## 歷史快照（以下原文逐位元組保留；數字、執行者與狀態只代表各自紀錄時點）

# Patent Map 目前進度 — Batch03（2026-11-07）

狀態：**已於 2026-11-07T13:38:01+00:00 套用隔離工作樹，local-unpublished**；正式資料與候選bytes已核對，尚未發布、合併或推送。

**本輪新增 16 件公報書目：541 + 16 = 557；557 = 原有 477 + 書目核實 80。** 前序維持 519 + 2 + 8 = 529，再加 Batch02 的 8 + 4 = 541；本輪依實際採納數計算，不把16件選案全數假定為可收錄。新增分組：CrossBar 8 件、Everspin 8 件。80 件書目中 1 件有獨立 Claim 1 審查、79 件未達該層；原有477的深度不由此推論。

索引仍為 **4,301**：**4,301 = 533 正式ID交集 + 14 歷史候選但不在正式庫 + 3754 在兩者之外**。最後一組包含 **3750 件尚未在本次批次分流帳冊結案、1 件已排除、3 件已查而待核**。這些是工作集合，不是已確認缺口或完整公司分母。逐案未解決或缺少明確判定者仍留在未完成集合。

歷史候選不變：**524 = 30 晉升 + 487 錯配 + 6 官方無授權通知 + 1 歸屬待核；隔離494**。Batch02／03的索引處置另列overlay，絕不加到494。Adesto US6985378B2仍缺 Axon→Adesto 證據；ATMI相關3案仍待Nantero歸屬／NVM範圍證據，除非新audit明確改判。歷史轉讓不等於現權利人。

**A／B／C 皆未整體完成。** A仍需有邊界的公司公報枚舉及逐案書目／NVM查核；B仍欠Claim1深度、現所有權、有效權利及全球同族；C需持續更新證據分層及對帳，並依既有規則完成未授權的完整驗收及發布決策。公司全量、有效權利、完整全球家族分母均UNKNOWN，不能用748／1,000舊目標或搜尋命中數計覆蓋率。

本輪 AGY 文字 audit 已完成並閒置；沒有 429 或確認畫面阻塞，本次節點後不再新派批次。來源：[exclusive-index-batch03-crossbar-audit](exclusive-index-batch03-crossbar-audit.json)、[exclusive-index-batch03-everspin-audit](exclusive-index-batch03-everspin-audit.json)、[書目帳冊](verified-publications.json)、[本輪數量對帳](patent-count-batch03-reconciliation.md)、[完整集合與來源hash](patent-count-batch03-reconciliation.json)。本批新增 UI 驗證為 **3 個不同案例通過**：初跑 2 件通過，1 件測試預期未解碼 Markdown numeric entities；修正該預期後僅重跑受影響 1 件通過，產品碼未因該測試修正而更動。[3 案測試紀錄](everspin-nvm-family-candidate/test-results.json)與[先前已通過的 38 案](batch02-focused-validation/summary.json)分開保留，**不能稱本輪重跑全41案**。

本批來源界線：US9019794B2 採一般 NVM 分組，不擴稱 MRAM；US8513636B2 的 priorityDate 保持 null，更正頁及印列／更正後母案日期另存 audit，不冒稱為首頁已核實欄位。

[本輪實際套用回條](index-batch03-apply-receipt.json)記錄97檔與備份`integration-backups\index-batch03-20261107T133801Z`。

[套用後限定驗證](index-batch03-post-apply-check.json)於 2026-11-07T13:38:52.876Z 完成：實際中英文各557件（477＋80）、97檔hash一致、限定7衍生檔 `changed: []`、限定Git差異檢查exit0，只有LF／CRLF提示。沒有執行或宣稱完整掃描、整套測試或全站驗收。

---

## 以下保留先前帳冊原文（含已套用541快照；字節未改，不代表最新數字）

# Patent Map 目前進度 — Batch02（2026-11-07）

狀態：**已於 2026-11-07T13:29:22+00:00 套用隔離工作樹，local-unpublished**。以下 541／64 已以實際產品資料、112 檔 bytes 核對回條及套用後限定檢查確認；尚未發布、合併或推送。

**數量序列為 519 + 2 + 8 = 529，再由本輪 529 + 8（CrossBar）+ 4（Nantero）= 541；541 = 原有 477 + 公報書目核實 64。** 這是本機資料分層數，不是全公司資產或有效權利總數。64 件中僅 YMC US12755787B2 有獨立 Claim 1 文本審查層；其餘 63 件未達該層。書目、Claim 1、附圖、歷史轉讓、現權利人及完整全球同族分別判定；兩件歷史轉讓不等於現所有權證明。

本輪 16 件索引選案中，CrossBar 8 件及 Nantero 4 件具收錄所需公報證據；包括保留正確案號的再頒專利 USRE46335E1。其餘 **4 件另列索引審查 overlay**：US5410974A 依刺繡機首頁／摘要排除；US5872422A、US5973444A、US6445006B1 因 ATMI 印列歸屬、Nantero 連結及 NVM 範圍未建立而待核。這 4 件未入正式庫，**不加入歷史 524 或 494 隔離數**。

歷史候選維持 **524 = 30 晉升 + 487 錯配 + 6 官方無授權通知 + 1 歸屬待核**；隔離 **494 = 370 + 124**。Adesto US6985378B2 是歷史候選中唯一歸屬待核，與上述索引 3 件待核分開追蹤；目前仍無 Axon→Adesto 證據。

## 索引與尚待處理的集合

完整 ID（含 kind）實算：**4,301 = 517 與 541 件目錄相交 + 14 在歷史候選但不在目錄 + 3,770 在兩者之外**。3,770 再分為 **3,766 尚未在目前批次歷史完成逐案分流 + 1 已排除 + 3 已查而待核**。這是工作集合，不是 confirmed gap、可新增授權件數或公司完整分母；公報索引已混有核實、排除及未決案，不能全稱未查。另批次選案本身不減少未完成來源核查數。

**Batch03 的 CrossBar 8 件與 Everspin 8 件仍在來源研究，尚未正式入庫，亦未加入 541／64；仍包含在上述 3,766 件待完成逐案處理工作內。**

公司專利池、指定法域現行有效權利、完整全球家族的分母均為 **UNKNOWN**。不能用舊 748／1,000 目標或搜尋命中數計算覆蓋率。

| 階段 | 本輪已完成／已有成果 | 仍未完成與驗收條件 |
|---|---|---|
| A：三層架構、Stage 14–16 | 原有、書目核實、隔離候選及公開索引分層；新增 Nantero 4 與 CrossBar 8 的來源審查結果 | 持續有範圍的公司／年度公報枚舉；逐案建立題名、日期、印列歸屬、發明人、PDF 原始 bytes/hash 與 NVM 關聯；不能以估計總量結案 |
| B：Stage 17–18、深度及同族 | 兩件歷史轉讓、YMC 單件 Claim 1、再頒案與局部延續關係證據均分層保留 | 歷史 Adesto 1 件、索引 ATMI 3 件各自續查；64 件中 63 件未有 Claim 1 審查層；現所有權、權利狀態及完整全球同族仍未知 |
| C：說明、對帳與整合 | 本批數量對帳及來源 audit；README 指向本帳冊；保留原有 477 且不撤回已核實擴充 | A／B／C 尚未全部完成；尚未發布、合併或推送。完整掃描／整套測試仍依既有確認規則，不能把局部驗證當全站驗收 |

## 證據、限定驗證與套用來源

- [541 件中文目錄](../../../data/nvm-vendor-patent-maps.json)、[英文目錄](../../../data/nvm-vendor-patent-maps-en.json)、[64 件書目帳冊](verified-publications.json)。
- [CrossBar 8 件來源 audit](exclusive-index-batch02-crossbar-audit.json)、[Nantero 8 件逐案 audit](exclusive-index-batch02-nantero-audit.json)、[AGY 文字覆核比較](exclusive-index-batch02-nantero-agy-comparison.json)。AGY 取回／文字審查與 Codex 獨立視讀分別記錄；不能稱兩次獨立視讀。
- [本輪 529→541 數量對帳](patent-count-529-to-541-reconciliation.md)、[可重算 JSON](patent-count-529-to-541-reconciliation.json)、[前次 519→529 對帳](patent-count-519-to-529-reconciliation.md)。
- [歷史候選396](candidate-adjudication-public.json)、[補充128](supplemental-tier2-128-adjudication.json)、[歷史轉讓](historical-attribution-followup-audit.json)、[YMC Claim 1](ymc-claim1-review-audit.json)。
- [限定套用 manifest](index-batch02-integration/apply-manifest.json)、[候選保全核對](index-batch02-integration/root-verification.json)、[38 案局部驗證紀錄](batch02-focused-validation/summary.json)。[實際套用回條](index-batch02-apply-receipt.json)記錄 2026-11-07T13:29:22+00:00、112 檔及原始備份 `integration-backups/index-batch02-20261107T132922Z`；[套用後局部核對](index-batch02-post-apply-check.json)於 2026-11-07T13:30:15.582665+00:00 通過，包含實際兩語 541／64、7 衍生檔 check 及限定 Git diff check。
- [US5410974A 索引來源調查](discovery-US5410974A-provenance-review.md)記錄既有異常描述在 normalize 時被簡化；未證實 citations 系統性混入。4301 原始索引未重新產生，最小保留描述 patch 僅留 task 提案。

局部驗證共 **38 個獨立案例已滿足**：首次 37 通過／1 因測試環境缺少 frozen fixture 失敗，補齊 fixture 後只重跑受影響檔案 6 案並全部通過；**不是 43 個獨立測試**，也不是前一階段的 31 案或全套測試。限定 **7 個**衍生檔 check 的 `changed: []`；其餘頁面／功能未宣稱全站通過。原有 529 筆、396 原始候選與非專利區塊的保全依 manifest／root-verification；本文件任務沒有重跑建置或測試。

---

## 以下為先前帳冊原文（歷史快照，字節保留；不代表本輪最新數量）

> **數量澄清（2026-11-07 定向對帳）：batch01 完成時正式收錄為 529 件，不是由 519 直接加 8 得到。正確序列是 519 + 2 + 8 = 529；也就是原有 477 件 + 本輪已核對公報書目的 52 件。**

| 階段 | 正式收錄 | 原有案卷 | 已核對公報書目層 | 本次增加 |
|---|---:|---:|---:|---|
| 歷史轉讓整合前 | 519 | 477 | 42 | 起點 |
| 歷史轉讓整合後、索引批次前 | 521 | 477 | 44 | US6747310B2（SST）、US7164603B2（Macronix） |
| 索引 batch01 整合後 | 529 | 477 | 52 | eMemory 4 件、Everspin 4 件 |

兩件歷史轉讓案原先在隔離／待核清單，未計入正式 519；完成此次公報與特定歷史轉讓證據整合後才正式新增。另 YMC US12755787B2 原已收錄，這次新增 Claim 1 導讀及附圖對齊證據，**件數增加 0**。

索引 batch01 的八件為：US6418060B1、US6448607B1、US6504763B1、US6710397B1（eMemory）；US7445943B2、US7447060B2、US7502253B2、US7697321B2（Everspin）。

兩語各為 529 個不重複完整公報 ID，無刪除；原有 477 件逐筆內容與所在廠商／編輯家族的 canonical SHA-256 均保全；verified-publications 帳冊為 42 → 44 → 52，與各階段已核對資料一一對應。此處是本機正式收錄文件數，不代表全球專利池、現行有效權利或完整公司資產；歷史轉讓亦不等於已證實現權利人。

對帳證據：[逐項對帳資料](patent-count-519-to-529-reconciliation.json) 與[對帳報告](patent-count-519-to-529-reconciliation.md)；依兩份整合收據、整合前完整備份及目前兩語 maps／verified-publications 核對。下文若保留 519、42 或僅「新增 8」的舊數，須按其紀錄時點理解，不可當作目前總數。

---

# Patent Map Current Progress — 2026-11-07

更新時間：2026-11-07T12:58:43.831772+00:00。狀態：**已套用隔離工作樹，local-unpublished**。以下為本次最新現況；後面的 521／44 與 519／42 是保留的歷史快照。

本地目錄現在為 **529 筆＝477 筆保留舊資料＋52 筆經公報書目核對的資料**。52 筆中有 **1 筆（YMC US12755787B2）**另具 Claim 1 原文導讀與附圖對照，其餘 51 筆未具該審查層。書目、Claim 1、歷史轉讓、現行所有權及完整全球同族分開計量。

本批先整合 US6747310B2 的 Actrans→SST 與 US7164603B2 的發明人→Macronix 歷史轉讓，保留真實首頁身分。歷史候選仍是 **524＝30 晉升＋487 錯配＋6 官方未授權通知＋1 歸屬待核**；隔離 **494＝370＋124**。唯一歸屬待核為 Adesto US6985378B2，尚無 Axon→Adesto 證據，文件封面 3 頁與下載 2 頁的差異也仍未解。歷史轉讓不等於現行所有權。

接著完成 8 件索引候選的原始 PDF 下載、實際 bytes/hash、首頁視讀與書目整合（Everspin 4、eMemory 4）。它們另列為中性 MRAM／NVM 公報書目分組，不冒稱 Toggle、NeoBit 等產品對應。AGY 負責下載與文字擷取；Codex 獨立視讀校正，包括 Brian R. Butcher 的姓名與 US6710397B1 首頁未載母案專利號的界線。實際下載的 8 份 PDF 內未發現附加更正證書文字；這不證明外部不存在另發更正。

來源：[529 筆中文資料](../../../data/nvm-vendor-patent-maps.json)、[英文資料](../../../data/nvm-vendor-patent-maps-en.json)、[52 筆書目帳冊](verified-publications.json)、[歷史轉讓稽核](historical-attribution-followup-audit.json)、[YMC Claim 1 稽核](ymc-claim1-review-audit.json)、[8 件索引批次稽核](index-batch01-bibliography-audit.json)。原始 PDF、首頁圖及下載回執已保存在本工作樹 `.tmp/publication-evidence-index-batch01/`。

## 剩餘工作與可信分母

探索索引的集合重新對帳為 **4,301＝505 已在本地目錄＋14 在歷史候選帳冊但不在目錄＋3,782 兩者之外**。3,782 僅是後續逐批篩選的索引 ID，不是已證實缺漏授權或可新增資產數。公司全部專利、有效權利及全球同族分母仍為 UNKNOWN，不能計算可信的全公司覆蓋率。

| 階段 | 已落地 | 未完成及驗收條件 |
|---|---|---|
| A：分層與 Stage 14–16 | 原始資料、書目核實、隔離候選與探索索引分層；Everspin／eMemory 本批 8 件完成書目收錄 | 其餘公司池繼續逐案枚舉，3,782 索引 ID 仍待分批查證；不能用舊 748 目標代替可信資產分母 |
| B：Stage 17–18 與深度研究 | 兩件歷史轉讓整合；YMC 一件 Claim 1 與附圖分層 | Adesto 1 件歸屬未決；新增核實 52 件中 51 件尚缺 Claim 1 審查層；所有權鏈、權利狀態及完整跨國同族仍需另證 |
| C：說明與整合 | 中英文目錄、書目分組、來源界線、數量與 7 個衍生檔同步 | A–B–C 未整體結案。全站／整套測試及發布依既定確認規則，尚未執行；不刪回 477，不把未知總量改成估計覆蓋率 |

## 本批驗證與保全

歷史轉讓／Claim 1 的 **24 項局部測試通過**；中性書目分組的 **7 項局部測試通過**。套用後中英文實際資料契約通過，限定 7 個專利地圖生成檔的 check 回傳 `changed: []`。第二批前的 521 筆紀錄、396 筆原始候選內容、歷史候選處置與專利地圖以外的生成區段均保留。完整逐檔備份與套用回執在本次 Codex task 的 `integration-backups/`；沒有 commit、push、merge、deploy、hard reset、ZIP、全專案掃描或整套測試。

## 先前現況快照（保留原文，非最新數字）

# Patent Map 剩餘工作帳冊：本批已套用狀態

快照時間：2026-11-07T12:48:12.584172+00:00。狀態：**已套用隔離工作樹 / local-unpublished，尚未發布、合併或推送 main**。

整合 owner 已於 2026-11-07 12:45:29 UTC 將 17 個限定檔案套用至 `patent-source-integrity` 隔離工作樹；實際中英文目錄均為 **521 筆／44 筆書目核實**。本次核對實際 5 份資料檔雜湊與套用回執一致，不再是僅存在 task 的未套用資料候選。此狀態不表示已發布、合併、推送或部署；main、其他分支與工作樹保持原位，未執行 reset。

本文件仍是待整合 owner 採用的帳冊更新稿；以下產品相對連結以 `docs/research/patent-map/overall-remaining-work-ledger.md` 為基準。task 驗證材料使用絕對本機路徑。

附錄完整保留原帳冊原文。附錄中的 519／42、496 筆隔離、3 件歸屬待核及其他舊狀態屬於歷史快照，**不可當成本批現況**。

## 本批可核對的變化

| 指標 | 本批候選 | 分母與含義 |
|---|---:|---|
| 本地候選目錄 | 521 | 477 筆原有遺留資料＋44 筆已完成公報書目核對的新增資料；不是公司持有量 |
| 新增書目核實集合 | 44 | 本批由 42 增加 2；書目核實不代表現行所有權、法律效力或完整同族已核實 |
| 有本輪 Claim 1 文本審查的新增資料 | 1／44 | YMC `US12755787B2`；其餘 43 筆尚無此審查層，不表示原有 477 筆完全沒有導讀 |
| 歷史候選全集 | 524 | 原 396 與補充 128 的不同候選 ID 聯集；已分類但不等於所有證據層皆已完成 |
| 候選晉升處置 | 30 | 26＋4；包含有證據的案號 kind 更正，不能用原始 ID 差集直接代替流程來源分類 |
| 隔離處置集合 | 494 | 487 錯配＋6 官方未授權通知＋1 歸屬待核；不是 494 件尚未審查 |
| 歸屬待核 | 1 | `US6985378B2`（Adesto 歸屬鏈仍未建立），為 494 的子集，不能另加 |
| 公司全球專利池／整體覆蓋率分母 | UNKNOWN | 未建立同日期、同法域、同文件／家族、同有效權利及 NVM 範圍的完整清單；不計算整體完成百分比 |

兩個候選帳冊的處置如下：

| 候選集合 | 全數 | 晉升 | 錯配 | 官方未授權通知 | 歸屬待核 | 隔離小計 |
|---|---:|---:|---:|---:|---:|---:|
| 原 396 | 396 | 26 | 367 | 3 | 0 | 370 |
| 補充 128 | 128 | 4 | 120 | 3 | 1 | 124 |
| 合計 | 524 | 30 | 487 | 6 | 1 | 494 |

依據：[候選目錄](../../../data/nvm-vendor-patent-maps.json)、[44 筆書目核實](verified-publications.json)、[原 396 處置](candidate-adjudication-public.json)、[補充 128 處置](supplemental-tier2-128-adjudication.json)。

## 歷史轉讓與 Claim 1 的證據範圍

- **US6747310B2**：USPTO 歷史轉讓 17776/0765 支持 Actrans 至 SST 的特定事件，因此編入 SST；公報首頁的 Actrans System Inc. 受讓人資訊仍保留。
- **US7164603B2**：USPTO 歷史轉讓 15194/0809 支持列名發明人至 Macronix 的特定事件。公報首頁未列公司受讓人，候選保留 `assignee: null`，不將 Macronix 回填成公報首頁受讓人。
- 上述兩案是**特定歷史轉讓事件已取得證據**，不等於目前權利人、完整所有權鏈、有效性或產品映射已核實。
- **US6985378B2**：已審文書支持 Arizona Board of Regents 至 Axon；未建立通往 Adesto 的證據鏈，故仍隔離。封面宣告 3 頁、官方索引與下載檔為 2 頁的差異未解，原始提交包完整性未確定；這也不能被推成「從未轉讓／授權給 Adesto」。
- **YMC US12755787B2**：已有 Claim 1 文本審查與 Figures 1–3 對齊；說明書及附屬項界線另列。這一筆只是增加審查層，不新增專利筆數；微觀注入機制、絕對操作參數、量測效能、現行所有權、法律效力與完整全球同族仍未核實。

依據：[歷史轉讓覆核](historical-attribution-followup-audit.json)、[YMC Claim 1 覆核](ymc-claim1-review-audit.json)。本帳冊使用既有覆核紀錄，未重新下載或重做原件審查。

## 探索索引的實算交集

以完整公報 ID（保留法域、號碼、kind code）實算：

**4,301＝497 已在新 521 筆候選目錄＋14 不在目錄但在歷史 524 筆帳冊＋3,790 兩者之外。**

本批新增的 `US6747310B2` 已在探索索引，`US7164603B2` 不在，因此由舊 496／15／3,790 變為 **497／14／3,790**，不是 498／13。這 3,790 是有限的索引待篩選集合，不是已證實缺少的授權專利或可新增資產數。

本批 44 筆的流程來源為 **30 個已映射晉升結果＋14 個其他核實新增**；原候選 `US7269047B2` 對應真實公報 `US7269047B1`。跨廠商重建仍保留原錯配候選的隔離處置，因此不得將 14 簡化成「14 個 ID 不在歷史帳冊」。詳見[先前來源映射說明](discovery-overlap-provenance-notes.md)；本批仍採同一分組原則。

下一批 [8 件索引選案](next-index-batch-selection.json)（4 Everspin＋4 eMemory）仍由 AGY 查證，**尚未納入已套用的 521／44**。依整合 owner 本次交接，首次 fetch 因 sandbox proxy `WinError 10013` 失敗，正走正常 native 單次權限流程執行同一腳本，並非繞過實際拒絕；額外點數保持 false。此為該批查證的執行狀態，不能算成成功取證。8 件均仍在 3,790 集合內，不能先算成新增核實成果，也不能先扣掉未核實工作量。

## A／B／C 剩餘工作與驗收

| 階段 | 已具備的本地成果 | 尚未完成／可信數量 | 驗收條件與實際限制 |
|---|---|---|---|
| **A：三層架構、Stage 14–16** | 保留遺留案卷、來源核實新增資料、候選隔離與探索索引的不同層級；本地資料與來源標記已有候選實作 | Everspin／Nantero／CrossBar／Weebit／eMemory／Attopsemi／Floadia 全公司清單尚非完整普查；Stage 14–16 舊數量目標不能視為實際資產。本批 8 件仍在查證，Nantero 既有索引缺題名的補證另待批次處理 | 每件新增須有真實公報、書目與實檔雜湊；索引、授權、申請、現行權利及同族分開。查不到就保留未知，研究工作可繼續，不以舊目標湊數 |
| **B：Stage 17–18 與後續擴充** | SST／Macronix 兩筆歷史歸屬候選完成本批整理；YMC 增加 1 筆 Claim 1 審查層。原 396＋補充 128 全數已有處置 | **Adesto 歸屬待核 1 件**；新增核實 44 中 **43 件尚無本輪 Claim 1 審查層**。3,790 索引 ID 待分批篩選；公司總量對帳、未覆蓋業務／前身／共同權利人與完整同族仍未完成 | Adesto 需建立可追溯的具體歸屬鏈並處理已知原件完整性問題，無證據不得晉升。其他書目、Claim 1、附圖工作可獨立推進；44 的深度審查指標不與 477 遺留案卷混算 |
| **C：說明、展示與整合驗收** | 17 個限定檔案已套隔離工作樹；中英文 521／44、三案資料契約與受影響檔案保全已完成整合端核對；24／24 局部測試通過。代表家族拓撲仍為 **10 根案、86 節點、102 關係** | 整合端已回報 7 項產物範圍檢查 `changed: []`；本次帳冊更新稿仍待整合 owner 套用，其他未完成的展示／研究驗收按實際範圍續做。全球同族是代表性拓撲，不是全公司完整家族池。公司分母 UNKNOWN，無整體覆蓋率。發布／合併尚未執行 | 保持中英文數量與證據層同步；驗收不得把特定歷史轉讓當 current owner，亦不得把 1 件 Claim 1 審查標成 44 件全完成。完整掃描／整套測試依現行確認規則；發布需既有授權範圍另行核對，不阻塞本地研究 |

A／B／C 均未整體結案。相容的 C 工作是清楚展示分層、來源及未知值，並非把新增資料刪回 477 件。原 748／873／1,000 等規劃目標仍不作可信資產分母。

## 本批驗證與變更紀錄

- 本次帳冊子任務只讀指定 JSON／帳冊、套用回執與審查報告，並重新核對實際資料；未執行全專案掃描、整套測試、網路查證或產品寫入。產品的 17 檔套用由整合 owner 另行完成。
- 檢查 521／44／477、原 396 與補充 128、524 處置加總、494 隔離與 1 件待核子集、中英文 ID 相同、1 件 Claim 1 範圍、8 件未納入候選及 4,301 互斥分區。
- 已套用證據：[latest-patent-integration-receipt.json](latest-patent-integration-receipt.json)，狀態 `applied-verified-bytes`、17 個限定檔案、保留逐檔 before／after SHA-256 與備份位置。
- [historical-attribution-code-review.md](historical-attribution-code-review.md) 記錄 24 tests、24 passed、0 failed、exit 0。整合 owner 另於本次交接回報實際中英文資料契約通過，以及 7 項產物範圍檢查 `changed: []`；本帳冊未重跑這些檢查，不把它們升格為全站驗收。
- 原受影響範圍保全結果見 [preservation-check.json](patent-integration-20261107/preservation-check.json)。
- 原帳冊 before SHA-256：`8ad3ea86da472534f8549d030c52453fdc72e654a55e6b4c3fd19d27d35fdbcc`，26,826 bytes。
- 變更來源及實算結果見 [current-ledger-integration-candidate-report.json](current-ledger-integration-candidate-report.json)。

## 歷史快照原文（完整保留，不是本批現況）

以下原文以文字區塊保留，其相對連結原本以產品工作樹的 `docs/research/patent-map` 為基準。未改寫歷史數字或原先狀態；本批現況以本頁前段為準。

````markdown
# NVM Patent Map 整體剩餘工作對帳總表 (Overall Remaining-Work Ledger)

**快照日期**：2026-11-07
**本地隔離候選目錄基準**：**519 筆**（477 筆保留之既有遺留紀錄［其承接之 legalStatus 分布為 426 筆 active、49 筆 expired、2 筆 unverified，全數未逐件重新比對真 PDF 首頁或最新官方維護狀態］＋ 42 筆公報首頁書目核實紀錄；見 [nvm-vendor-patent-maps.json](../../../data/nvm-vendor-patent-maps.json) 與 [nvm-vendor-patent-maps-en.json](../../../data/nvm-vendor-patent-maps-en.json)）
> [!IMPORTANT]
> **發布狀態說明**：519 筆僅為本隔離工作區（`patent-source-integrity`）中整理與對帳之**本機候選目錄**，**尚未發布、合併或推送至生產環境／主分支**。原始工作樹（`[workspace]/projects/nvm-hub`）主分支仍保留含有 1,000 筆之受污染目錄（477 筆遺留 ＋ 523 筆擴充候選）。未來發布需待使用者明確授權，但發布授權門禁**不阻塞**本地進行中之研究與資料工作。
**歷史候選全集 (Source-Candidate Population)**：**524 筆** 跨兩份快照聯集之不同候選 ID（見 [candidate-adjudication-public.json](candidate-adjudication-public.json) 與 [supplemental-tier2-128-adjudication.json](supplemental-tier2-128-adjudication.json)）
**隔離候選總數 (Quarantined Total)**：**496 筆**（包含 3 筆歸屬待核子集；見 [remaining-10-quarantine-source-plan.json](remaining-10-quarantine-source-plan.json)）
**公開探索索引池 (Discovery Catalog)**：**4,301 筆** 唯一公報 ID（來自 16 個研究範圍、29 組查詢、5,099 次查詢觀察；經 Codex 獨立審查完成之最終對帳為：496 筆落於本機目錄 519 筆中、15 筆落於本機目錄外但屬歷史候選 524 筆範圍、3,790 筆不在兩者之中；此為探索索引 ID，非官方授權專利總量；見 [nvm-patent-discovery-catalog.json](../../../data/nvm-patent-discovery-catalog.json)）
**全球廠商母體／覆蓋率分母**：**未知 (UNKNOWN)**（無單一、同口徑之全球專利母體，嚴格禁止計算虛構覆蓋率百分比）

---

## 一、高層對帳摘要：專利地圖整體進度與邊界 (Executive Summary for the project owner)

為回答 專案擁有者 關於「專利地圖整體還剩多少工作」的核心問題，本帳冊依據真實工作樹現況、不可變稽核回執與公報證據建立對帳：

1. **候選身分審查已全數完成分類／處置 (524 / 524 筆 classified/dispositioned)**：
   - 歷史候選全集共 **524 筆**（原 396 帳冊 396 筆 ＋ 補充 128 帳冊 128 筆，兩帳冊交集為 0 筆、聯集為 524 筆；先前所載 395 筆係指原 396 候選中有 395 筆落於受污染之 523 筆目錄中：`395 + 128 = 523`、`395 + 1 = 396`；見 [supplemental-tier2-128-candidate-ledger.json](supplemental-tier2-128-candidate-ledger.json)）。
   - 全數 524 筆皆已取得明確分類處置，但**非全數問題已解決（not all resolved）**，亦非全量完成原始 PDF 審核：
     - **28 筆** `promoted-corrected`（更正首頁書目後晉升本機候選目錄：原 396 帳冊 25 筆 ＋ 補充 128 帳冊 3 筆）。
     - **487 筆** `audited-mismatch/not-attributable`（留置隔離：原 396 帳冊 367 筆 ＋ 補充 128 帳冊 120 筆；由身分、題名、公報 kind 或受讓人錯配等混合證據層級支持，非全數完成全本真 PDF 首頁視讀）。
     - **6 筆** `official-no-grant`（經 USPTO Official Gazette 公報勘誤確認未授權刪除，留置隔離：歷史控制案 `US8174880B2` 1 筆 ＋ Batch 11 官方公報勘誤確認 5 筆；見 [remaining-10-quarantine-source-plan.json](remaining-10-quarantine-source-plan.json)）。
     - **3 筆** `audited-attribution-pending`（身分明確但官方轉讓契約待調閱審核，留置隔離：原 396 帳冊 1 筆 `US6747310B2` ＋ 補充 128 帳冊 2 筆 `US6985378B2`、`US7164603B2`）。
     - **0 筆** `retrieval-unresolved`（檢索未解案為 0）。
   - **隔離候選總數** 為 **496 筆**（`487 + 6 + 3 = 496`，其中 3 筆歸屬待核案為隔離總數中的一個**子集**，非額外案件）。
2. **本機目錄 519 筆與核實公報 42 筆之真實關係**：
   - 本機候選目錄 519 筆包含 477 筆未重驗遺留資料與 42 筆核實公報。
   - 42 筆核實公報由兩部分構成（見 [verified-publications.json](verified-publications.json)）：
     - **28 筆** 來自候選帳冊之工作流晉升更正案（原 396 晉升 25 筆 ＋ 補充 128 晉升 3 筆；其中 1 筆公報 kind 由 B2 更正為 B1：`US7269047B1`）。
     - **14 筆** 來自其他工作流核實加入案（10 筆先前獨立來源收錄公報，如 Adesto `US8426839B1`、Macronix `US8203187B2`；加上 4 筆跨廠商獨立核實線索 `US8705282B2`、`US8374019B2`、`US7206227B1`、`US9390790B2`；其中 3 筆與原候選同 ID 但為跨廠商獨立重納入、1 筆跨廠商由 B2 更正為 B1：`US7206227B1`；嚴格落在歷史 524 候選範圍外之核實 ID 數為 12 筆，非 14 筆完全全新 ID；見 [special-and-cross-vendor-cases-audit.json](special-and-cross-vendor-cases-audit.json)）。
   - 42 筆公報目前**僅完成公報首頁書目核實**（案號、kind、題名、申請日、核准日、發明人、授權當下列載受讓人）；`claimFocus` 欄位在目前資料結構中**未填寫／不存在**（42 筆皆無非空 claimFocus 內容）。
   - **技術深度完成度獨立未驗證**：Claim 1 技術導讀、附圖審查、即時法律有效狀態（legal status）與現時所有權轉讓鏈（current title / assignment chain）為**彼此獨立的完成度指標**，目前均列為未驗證／未完成層級。操作物理參數（如寫入／抹除電壓）可能出現在說明書而非每項請求項中，不以單一欄位代替技術深度。
3. **探索目錄 4,301 筆與母體關係**：
   - 探索目錄 4,301 筆唯一 ID（經 Codex 獨立審查完成最終分區對帳：496 筆落於本機目錄 519 筆中、15 筆落於本機目錄外但屬歷史候選全集 524 筆範圍、3,790 筆不在兩者之中；3,790 筆為已知索引分檢計數，相對於全球真實授權母體之缺口仍屬未知 UNKNOWN）。
   - 因此，4,301 筆**不可視為全量淨新增工作**：其中已知 3,790 筆索引 ID 落於本機目錄與歷史候選帳冊之外，但未來實際符合資格之真實授權專利新增數量與全球真實資產缺口，判定為 **未知 (UNKNOWN)**。
4. **無全球百分比與拒絕虛構目標**：
   - 各廠商宣稱數據口徑嚴重分歧（含申請中、外國案、非 NVM 業務），不具備同日、同法域、同定義之母體分母。
   - 原始腳本所列之 Stage 14（+85）、Stage 15（+64）、Stage 16（+122）、Stage 17（+125）、Stage 18 原始規劃與受污染輸入 127 筆（兩者口徑不同）以及舊 UI `15,000+` 橫幅，均屬**未經證實的非資產規劃目標／假字串**，非資產事實。全球母體判定為 **UNKNOWN**，不予推估總體覆蓋率百分比。

---

## 二、A / B / C 各階段進度與具體剩餘工作對帳 (Status by Phase)

| 階段與範圍 | 已完成工作 (Completed) | 剩餘未完成工作 (Remaining) | 已證實分母與母體現況 | 驗收條件 (Acceptance Criteria) | 具體阻塞與解阻狀態 |
|---|---|---|---|---|---|
| **Phase A：Stage 14**<br>(Everspin, Nantero) | • 原 85 筆候選分類處置完成（1 筆更正晉升 `US7335395B2`、14 筆確認錯配留置隔離、70 筆既有判定）<br>• 主查詢收錄 570 / 274 個公開 ID<br>• 建立 Everspin、Nantero 根案家族拓撲 | • 原始規劃標的 +85 筆非資產事實，錯配 14 筆維持隔離<br>• 核實專利之 Claim 1 深入導讀與附圖未補 | 候選分母：85 筆（100% 已分類）；全球母體：未知 (UNKNOWN)（未建立同日同口徑已授權專利清冊） | • 晉升僅依真實 PDF 首頁書目<br>• 錯配候選嚴格維持隔離不硬補 | **無阻塞 (Unblocked)**；錯配維持隔離，可獨立推進 Claim 1 導讀 |
| **Phase A：Stage 15**<br>(CrossBar, Weebit) | • 原 64 筆候選分類處置完成（11 筆真 PDF 核對確認為第三方錯配、53 筆既有判定）<br>• 公開候選收錄 256 / 17 個 ID<br>• CrossBar 新根案完成 PDF 核對 | • 原始規劃標的 +64 筆非資產事實，錯配 11 筆維持隔離<br>• Weebit 合作機構與共有權利範圍未建立 | 候選分母：64 筆（100% 已分類）；全球母體：未知 (UNKNOWN)（未建立同日同口徑已授權專利清冊） | • 錯配候選嚴格維持隔離<br>• 不以合作機構非自有專利虛增公司件數 | **無阻塞 (Unblocked)**；不硬湊筆數，錯配維持隔離 |
| **Phase A：Stage 16**<br>(eMemory, Attopsemi, Floadia) | • 原 122 筆候選分類處置完成（20 筆確認錯配；2 筆 `US7936605B2`、`US11232837B2` 經官方公報勘誤確認未授權轉為 `official-no-grant`）<br>• 有界別名查詢完成（力旺 439、上峰［Attopsemi］76、Floadia 26） | • 核實專利之 Claim 1 深度導讀未補<br>• 力旺自報 1,370+ 件中之美國 NVM 子集清冊尚未建立<br>• 力旺與 PUFsecurity 集團專利重疊未拆分 | 候選分母：122 筆（100% 已分類）；全球母體：未知 (UNKNOWN)（各廠定性宣稱口徑互不相容） | • 官方勘誤案以 Official Gazette 勘誤公告為唯一依據<br>• 跨公司集團重疊專利需逐筆區分 | **無阻塞 (Unblocked)**；原 2 筆 HTTP 404 案已由官方公報勘誤完全解決 |
| **Phase B：Stage 17**<br>(SST, Kilopass, Sidense, YMC, NSCore, AEON) | • 原 125 筆候選＋1 筆替代案分類處置完成（1 筆晉升 `US7269047B1`、7 筆錯配、1 筆替代案 `US6794249B2` 錯配隔離）<br>• **YMC `US12755787B2` 取得官方 11 頁 PDF 首頁核對晉升**（[ymc-official-pdf-followup-audit.json](ymc-official-pdf-followup-audit.json)）<br>• 公開候選枚舉（SST 998、Kilopass 80、Sidense 33、NSCore 30、YMC 27） | • **`US6747310B2`（Actrans 轉讓 SST）官方轉讓紀錄調得，契約 PDF 內容審核中（維持歸屬待核）**<br>• SST 主查詢分頁達邊界（約 4,432 筆需按年份分區查詢）<br>• AEON 業務移轉專利清冊未完整建立 | 候選分母：126 個不同 ID（100% 已分類）；全球母體：未知 (UNKNOWN)（各廠定性宣稱口徑互不相容） | • `US6747310B2` 需完成 Reel 017776 Frame 0765 官方契約全文審查<br>• YMC 專利已具備官方 PDF 需補齊 Claim 1 | **進行中 (In Progress)**：官方轉讓記錄及契約 PDF 已調得，正進行逐頁內容視讀審核 |
| **Phase B：Stage 18**<br>(Adesto, Macronix, Spin Memory) | • 127 筆補充候選分類處置完成（3 筆旺宏更正晉升 `US7187590B2`、`US7440328B2`、`US8094493B2`；119 筆錯配；2 筆歸屬待核 `US6985378B2`、`US7164603B2`；3 筆經官方公報確認未授權轉為 `official-no-grant`：`US9666795B2`、`US7692965B2`、`US7706187B2`；合計 127 筆）<br>• 4 筆跨廠商獨立核實案納入（見 [special-and-cross-vendor-cases-audit.json](special-and-cross-vendor-cases-audit.json)）<br>• 公開候選收錄（Adesto 187、Macronix 1,042［主查詢 q1 遭遇前端 UI 上限觀察得 999 筆唯一 ID；q2 部分枚舉 100 筆唯一 ID 且淨增 43 筆；q3 2 筆皆已包含於前述集合；聯集去重為 1,042 筆，存在 q1 介面上限與 q2 部分枚舉之待辦 backlog］） | • **`US6985378B2` 官方轉讓紀錄調得（Axon 案），契約 PDF 審核中（歸屬待核）**<br>• **`US7164603B2` 官方轉讓紀錄調得（發明人轉讓旺宏），契約 PDF 審核中（歸屬待核）**<br>• Spin Memory 尚未建立公開索引查詢範圍<br>• 三家廠商宣稱總量尚未取得官方年報與 10-K 原件拆分 | 補充候選分母：127 筆（100% 已分類；注意：Stage 18 原始規劃目標與 127 筆受污染輸入口徑不同）；全球母體：未知 | • 兩案需完成官方轉讓契約全文審查（Reel 014217/0618、015194/0809）<br>• 取得 Adesto 10-K 與旺宏年報 NVM 專利清冊 | **進行中 (In Progress)**：官方轉讓記錄及契約 PDF 已調得，正進行逐頁內容視讀審核 |
| **Phase C：介面、拓撲與發布**<br>(UI, Topology, Topics) | • 本機雙語專利地圖、搜尋介面與知識主題已同步至 519 筆本機目錄（見 [unresolved-notices-ui-regeneration-receipt.json](unresolved-notices-ui-regeneration-receipt.json)）<br>• 10 個代表根案家族拓撲已建立（86 節點、102 條已納入關係；僅為 Google Patents 索引導向之引用／同族參照，非 DOCDB 官方同族資料庫審查、非法律所有權證明，亦不含額外外國專利全文 PDF） | • **發布至生產環境／主分支**（受限於未來顯式授權門禁，非當前研究阻塞）<br>• 42 筆核實專利之 Claim 1 深入技術導讀尚未展開<br>• Sidense 一條 PCT 父案部分延續關係待釐清 | 本機目錄分母：519 筆；家族拓撲：10 個根案 | • 經由 專案擁有者 明確授權後方可合併與發布主分支<br>• Claim 1 導讀需依真實公報全文提煉技術特徵 | **解阻 (Unblocked for research)**；發布為未來里程碑，不阻礙進行中研究 |

---

## 三、數量結構與可信分母勾稽表 (Quantities & Credible Denominators)

```
                            ┌──────────────────────────────────────────────┐
                            │  歷史候選全集：524 個不同 ID (跨兩快照聯集)   │
                            └──────────────────────┬───────────────────────┘
                                                   │
                        ┌──────────────────────────┴──────────────────────────┐
                        │                                                     │
           ┌────────────┴────────────┐                           ┌────────────┴────────────┐
           │ 原 396 帳冊候選 (396 筆) │                           │ 補充 128 帳冊候選 (128 筆)│
           └────────────┬────────────┘                           └────────────┬────────────┘
                        │                                                     │
                ┌───────┴───────┐                                     ┌───────┴───────┐
                │ 晉升本機: 25   │                                     │ 晉升本機: 3    │
                │ 錯配隔離: 367  │                                     │ 錯配隔離: 120  │
                │ 官方未授: 3    │                                     │ 官方未授: 3    │
                │ 歸屬待核: 1    │ (US6747310B2)                       │ 歸屬待核: 2    │ (US6985378B2, US7164603B2)
                │ 檢索未解: 0    │                                     │ 檢索未解: 0    │
                └───────┬───────┘                                     └───────┬───────┘
                        │                                                     │
                        └──────────────────────────┬──────────────────────────┘
                                                   │
                                ┌──────────────────┴──────────────────┐
                                │ 全案分類處置總計 (524 筆)            │
                                │ • 晉升本機候選目錄：28 筆            │
                                │ • 隔離候選總數：496 筆               │
                                │   ├─ 錯配排除：487 筆               │
                                │   ├─ 官方公報未授權：6 筆           │
                                │   └─ 歸屬待核子集：3 筆              │
                                │ • 檢索未解案：0 筆                  │
                                └─────────────────────────────────────┘
```

### 1. 本地隔離候選目錄 (Isolated Local Candidate Catalog)：519 筆
- **477 筆**：歷史遺留專利（原樣保全，其承接之 legalStatus 分布為 426 筆 active、49 筆 expired、2 筆 unverified；全數皆未重新逐件比對真 PDF 首頁或最新官方維護狀態，非全數標記為 unverified，但全數未重新驗證）。
- **42 筆**：經公報真實 PDF 首頁書目核實之專利（首頁核實，`claimFocus` 未填寫，Claim 1 與即時法律有效狀態未驗證；見 [verified-publications.json](verified-publications.json)）。
  - *來源勾稽 (28 + 14 = 42)*：
    - **28 筆** 來自候選帳冊之工作流晉升更正案（原 396 帳冊 25 筆 ＋ 補充 128 帳冊 3 筆；其中 1 筆公報 kind 由 B2 更正為 B1：`US7269047B1`）。
    - **14 筆** 來自其他工作流核實加入案（10 筆先前獨立來源收錄公報，加上 4 筆跨廠商獨立核實線索；其中 3 筆與原候選同 ID 但為跨廠商獨立重納入、1 筆跨廠商由 B2 更正為 B1：`US7206227B1`；嚴格落在歷史 524 候選範圍外之核實 ID 數為 12 筆，非 14 筆完全全新 ID；見 [special-and-cross-vendor-cases-audit.json](special-and-cross-vendor-cases-audit.json)）。

### 2. 隔離候選庫 (Quarantined Candidates)：496 筆 (371 + 125)
- **487 筆**：`audited-mismatch/not-attributable`（經核對為身分、題名、kind 或受讓人錯配等混合證據層級支持，留置隔離）。
- **6 筆**：`official-no-grant`（經 USPTO Official Gazette 公報勘誤確認未授權刪除，留置隔離；見 [remaining-10-quarantine-source-plan.json](remaining-10-quarantine-source-plan.json)）。
- **3 筆**：`audited-attribution-pending`（**此 3 筆為 496 筆隔離總數中的子集**：`US6747310B2`、`US6985378B2`、`US7164603B2`）。
- **0 筆**：`retrieval-unresolved`（檢索未解案為 0）。

### 3. 公開探索索引池 (Discovery Catalog)：4,301 筆唯一 ID
- 16 個廠商／業務研究範圍，共 **29 組查詢**，產生 **5,099 次查詢觀察**，依完整專利號去重後為 **4,301 個唯一 ID**（見 [nvm-patent-discovery-catalog.json](../../../data/nvm-patent-discovery-catalog.json)）。
- **集合交集與母體關係**：經 Codex 獨立審查完成最終分區對帳，4,301 筆探索索引 ID 在各集合之精確分布為：
  - **496 筆** 落於本機候選目錄（519 筆）中；
  - **15 筆** 落於本機目錄外但屬於歷史候選全集（524 筆）範圍；
  - **3,790 筆** 不在上述兩者之中（此 3,790 筆為已知索引分檢計數，相對於全球真實授權專利母體之差距判定為 **未知 UNKNOWN**）。
  - 注意：此為探索索引 ID（discovery index only），非官方授權專利總量，不可直接視為淨增待辦案卷。

### 4. 廠商母體與覆蓋率分母：未知 (UNKNOWN)
- 各廠商宣稱數據口徑嚴重分歧（含申請中、外國案、非 NVM 業務），不具備同日、同法域、同定義之母體分母。
- 舊 UI 之 `15,000+` 為已剔除之虛構字串。本專案不提供任何推估之全體百分比。

---

## 四、剩餘工作流 (Workstreams)、驗收條件與技術阻塞 (Workstreams & Blockers)

### 工作流 1：歸屬待核 3 案之官方轉讓原件調閱與審核 (P1，高風險邊界案)
- **目標案件**：
  1. `US6747310B2`（SST / Actrans）：次級索引指涉 2006-06-14 自 Actrans 轉讓至 SST 之事件（Reel 017776 Frame 0765）。
  2. `US6985378B2`（Adesto / Axon）：次級索引指涉 2003-06-30 自 Arizona Board of Regents 轉讓至 Axon 之事件（Reel 014217 Frame 0618），另有 Adesto 技術授權線索。
  3. `US7164603B2`（Macronix / 發明人）：次級索引指涉 2004-09-28 發明人 Shih 與 Lue 轉讓至旺宏之事件（Reel 015194 Frame 0809）。
- **調閱成果、官方證據與契約審查 (Evidence & Deed Review)**：
  - **已透過 USPTO Assignment Center 官方公開端點（`/ipas/search/api/v3/public/search/patent`）成功完成 3 案檢索與契約原件調閱**（原始查詢回執：[.tmp/attribution-source-retrieval-20261107/assignment-query-receipt.json](../../../.tmp/attribution-source-retrieval-20261107/assignment-query-receipt.json)；契約下載回執：[.tmp/attribution-source-retrieval-20261107/assignment-deeds-download-receipt.json](../../../.tmp/attribution-source-retrieval-20261107/assignment-deeds-download-receipt.json)）：
    1. `US6747310B2`（SST）：官方登載 16 筆事件全數調得（`backendPagination: false`）。包含 Reel 17776 Frame 0765（2006-06-14 登記之 NUNC PRO TUNC ASSIGNMENT，自 Actrans Systems Inc. 轉讓至 Silicon Storage Technology, Inc.；官方 4 頁契約 PDF 已下載驗證，2,469,944 bytes，SHA-256 `17ab3e5144a17d9453b6081c8a3dc8551ffd09dea14963c0d0c3c5bf12ddeea1`）。獨立 4 頁審查支持自 Actrans 至 SST 之歷史轉讓事實。後續登載包含 SST 與母公司 Microchip 之擔保權益與解除。
    2. `US6985378B2`（Adesto）：官方登載 2 筆事件全數調得（`backendPagination: false`）。包含 Reel 13737 Frame 0807（2003-02-10 登記 Kozicki 轉讓至 Arizona Board of Regents）與 Reel 14217 Frame 0618（2003-06-30 登記 Arizona Board of Regents 轉讓至 Axon Technologies Corporation；官方 2 頁契約 PDF 已下載驗證，1,970,410 bytes，SHA-256 `c90641e6fe93af571a6131ef35d4f380dcaa6784790d1a55639bbc4206224af4`）。封頁載明含封面為 3 頁，實際官方提供與索引為 2 頁；兩頁皆實質綁定申請案號 10/268,107 且具備簽署文本，支持 Arizona Board of Regents 轉讓予 Axon 之有界歷史事實，但無法支持完整原始卷宗全部主張；本次公開檢索快照中僅傳回此 2 筆紀錄，未觀察到名義為 Adesto 之登載事件，不能歸屬 Adesto，其現時所有權與完整權利鏈仍屬未驗證。
    3. `US7164603B2`（Macronix）：官方登載 1 筆事件全數調得（`backendPagination: false`）。包含 Reel 15194 Frame 0809（2004-09-28 登記發明人 Shih 與 Lue 轉讓至 Macronix International Co., Ltd.；官方 3 頁契約 PDF 已下載驗證，2,700,484 bytes，SHA-256 `6e82e1447eefb66644628dd53691d05f7db3e12f69edd30a51454968f0f9fe22`）。獨立 3 頁審查支持發明人 Shih 與 Lue 轉讓至旺宏之歷史轉讓事實。
- **重要法理區分與處置邊界**：
  - 官方登記（recordation）僅證明當事人曾向專利局登記轉讓行為，不能等同於現時權利人（current title）之終局法律證明。
  - **嚴格維持不依摘要逕改目錄計數**：三案目前仍保留於 496 筆隔離庫中（維持 `audited-attribution-pending` 狀態），待完成正式公報書目契約審核並產出證據審計後始行處置，不設立未授權之額外審批閘門，亦不妄斷未閱之 PDF 內容。

### 工作流 2：42 筆核實公報之 Claim 1 深入技術導讀 (P2，技術內容深化，獨立可行)
- **目標標的**：本機目錄中已取得真實 PDF 之 42 筆專利（包含 YMC `US12755787B2`、旺宏 `US7187590B2`、SST `US8705282B2` 等；見 [verified-publications.json](verified-publications.json)）。
- **現況缺口**：42 筆目前僅具備首頁書目，`claimFocus` 尚未填寫，未展開 Claim 1 技術請求項導讀。注意：請求項導讀、附圖審查、所有權鏈與家族拓撲為個別獨立指標；操作偏壓等物理參數視說明書與請求項實際內容而定，不強求每項請求項皆有操作參數。
- **驗收條件**：依據真實公報 PDF 逐件提煉 Claim 1 結構與發明特徵，更新雙語知識庫與地圖導讀。
- **阻塞狀態**：**無阻塞 (Unblocked)**。已具備真實 PDF 與工作區檔案，完全可獨立推進。

### 工作流 3：探索目錄 4,301 筆候選之重疊對帳與高價值案卷甄選 (P3，專利庫實質擴充)
- **目標標的**：從 4,301 筆索引候選中，先釐清與本機 519 及候選 524 之重疊情況（已由 Codex 初步對帳為 496 / 15 / 3,790），再針對核心廠商篩選出具代表性之授權專利。
- **驗收條件**：下載官方真 PDF、計算檔案雜湊、核實首頁書目後逐批晉升。
- **阻塞狀態**：**無阻塞 (Unblocked)**。可依批次計畫分期推進。

### 工作流 4：三家新增廠商官方揭露原件核實 (P4，公司總量對帳)
- **目標標的**：Adesto（SEC EDGAR 10-K 原件）、Macronix（官方年報專利專頁與 NVM 拆分）、Spin Memory（官方揭露原件；見 [supplemental-company-disclosures-pending.json](supplemental-company-disclosures-pending.json)）。
- **驗收條件**：取得具有法律效力之官方年報或監管申報文件原件，標註基準日並拆分 NVM 範圍。
- **阻塞狀態**：需調閱對應歷史年度之 SEC 10-K 及公開年報原件。

### 工作流 5：主分支發布與生產環境部署 (P5，工程結案)
- **現況**：目前所有修復、對帳與目錄重建均位於本隔離 worktree（`patent-source-integrity`），原始工作樹仍維持舊狀。
- **驗收條件**：取得 專案擁有者 對版本發布、合併主分支之明確指示後，依 Git 規範執行乾淨提交與部署。
- **阻塞狀態**：**未來顯式授權門禁 (Future Authorization Gate)**；未獲指示前不執行 merge / push，但**不阻塞**上述研究工作之推進。

---

## 五、建議下一步行動 (Next Action)

1. **官方轉讓契約全文逐頁視讀**：針對已下載驗證之 3 份官方轉讓契約 PDF（SST `US6747310B2` 4 頁、Adesto/Axon `US6985378B2` 2 頁、Macronix `US7164603B2` 3 頁），結合 Codex 獨立視讀發現，進行逐頁文本、簽署人與權利條款稽核。
2. **立即可推進之獨立工作**：在不依賴外部查詢的前提下，**針對已取得官方完整 11 頁 PDF 之 YMC `US12755787B2` 執行 Claim 1 深入技術導讀與技術特徵對帳**，以扎實的技術內容推進專利地圖深度。

````
