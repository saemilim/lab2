# 지킬 기능 체크리스트 — bakerydemo 2022 → Wagtail 8.1 · Django 6 · Python 3.12

근거: `notes/request.md`(8개 항목) + 코드(`bakerydemo/bakerydemo/`) + 원본 서버(포트 8040) 화면 확인.
유저가 쓰는 화면과 외부 연동 API만 적었다(관리자 `/admin/`은 제외).
`확인` 열: 화면 = 원본 서버에서 직접 응답을 확인함 · 코드 = 코드만 읽음 · 브라우저 = 브라우저로 봐야 함.
POST(문의 보내기)는 DB가 바뀌어서 하지 않았다 → 올린 뒤 비교 때 한 번 확인한다.

## 올리기 전에 저장해 둘 기준값
- [ ] `/api/v2/pages/`(20개씩, `?offset=20`까지), `/api/v2/images/`, `/api/v2/documents/` 응답 JSON
- [ ] 아래 화면의 HTML 또는 스크린샷
- [ ] DB 건수(아래 「데이터」 표)

## 1. 메뉴
| 기능 | 기준 | 확인 |
|---|---|---|
| 상단 메뉴 6개, 이 순서 | Breads · Locations · Blog · Gallery · Contact Us · About (홈에서 `show_in_menus` 켜진 자식) | 화면 |
| 로고를 누르면 홈 | `header.html:7` | 코드 |
| 모든 화면이 열린다 | `/` `/breads/` `/blog/` `/locations/` `/contact-us/` `/gallery/` `/about/` 모두 200, 없는 주소는 404 | 화면 |
| 현재 항목 강조 | `top_menu`의 `active` (`self` 의존) | 코드 |
| 좁은 화면 ☰ 단추로 메뉴 열림 | jQuery 1.12 + Bootstrap 3 `data-toggle="collapse"` (`header.html:7-8`, `base.html:42-43`) | **브라우저** |
| 이동 경로(breadcrumbs) · 푸터(링크 3개 + 푸터 문구) | `breadcrumbs.html`, `footer.html` | 코드 |

## 2. 블로그
| 기능 | 기준 | 확인 |
|---|---|---|
| `/blog/` 글 6개, 순서 고정 | The Great Icelandic Baking Show → Desserts with Benefits → Bread and Circuses → The Joy of (Baking) Soda → The Greatest Thing Since Sliced Bread → Tracking Wild Yeast | 화면 |
| 카드 내용 | 이미지 · 제목 · 소개 15단어 · 게시일("March 21, 2019 by") · 저자 | 화면 |
| 태그 8개, 이 순서 | baking · dessert · fermentation · fire · grain · sandwich · soda · yeast | 화면 |
| 태그를 누르면 그 태그의 글만 | `/blog/tags/baking/` → 「Viewing all blog posts by baking」 + 글 1개(The Greatest Thing Since Sliced Bread) | 화면 |
| 없는 태그는 `/blog/`로 돌아감 | `/blog/tags/nonexistent/` → 200, 최종 주소 `/blog/` | 화면 |
| 목록의 태그 링크는 끝 `/`가 없다 | `/blog/tags/baking` → 301 → `/blog/tags/baking/` (`blog/models.py:118-119`) | 화면 |
| 글 상세 | 소개 · 저자(아바타+이름) · 게시일 · 본문 · 「Tagged with」 태그 | 코드 |

## 3. 빵
| 기능 | 기준 | 확인 |
|---|---|---|
| `/breads/` 빵 11개, 한 페이지 | 12개 단위 페이지, 정렬 `-first_published_at` | 화면 |
| 빵마다 원산지(Origin)와 종류(Type) | 예: Afghanistan / Flatbread · Scandinavia / Rye bread · India / Unleavened Flatbread | 화면 |
| 목록 첫 항목들 | Bolani → Black bread → Bhakri … | 화면 |
| 빵 상세 | 원산지 · 종류 · 재료 · 소개 · 본문 | 코드 |

## 4. 매장
| 기능 | 기준 | 확인 |
|---|---|---|
| `/locations/` 매장 6개 | 제목순: Akranes · Hof · Höfn · Reykjavik · Selfoss · Vik (주소 + Map 링크 포함) | 화면 |
| 영업시간 표시 | `/locations/akranes/` → 「MON: 9 a.m. - 6 p.m.」「TUES: 9 a.m. - 8 p.m.」… 시각은 `9 a.m.` 꼴 | 화면 |
| 영업 상태 문구 | 「This location is currently open」/「Sorry, this location is currently closed」 — 서버 현재 시각 기준 | 화면 |
| 휴무일 | `closed` 체크한 요일은 「Closed」 | 코드 |
| 주소 · 지도(Google Maps) | 위도/경도 → 지도 + 마커 | 브라우저 |

## 5. 검색
| 기능 | 기준 | 확인 |
|---|---|---|
| 헤더 검색창 → `/search/?q=…` | `header.html:15`는 `/search`(끝 `/` 없음) | 코드 |
| `q=bread` 결과 6개 | Bread: Bagel · Bread: Black bread · Blog post: Bread and Circuses · Blog post: The Great Icelandic Baking Show · The Joy of (Baking) Soda · The Greatest Thing Since Sliced Bread | 화면 |
| 결과 표기 | 「Blog post:」「Location:」, 빵은 「Bread」(콜론 없음) | 화면 |
| 결과 없음 | `q=zzzz` → 「No results found」 | 화면 |
| 검색어 없음 | `/search/` → 「You didn’t search for anything!」 | 화면 |
| 검색 대상 3종만 | 글 · 빵 · 매장. 홈 · About · Gallery · Contact는 안 나온다 (`search/views.py:26-36`) | 코드 |
| 검색어 기록 | 검색마다 `Query` 저장 (`search/views.py:38-41`), 현재 3건 | 코드 |

## 6. 문의 (`/contact-us/`)
| 기능 | 기준 | 확인 |
|---|---|---|
| 폼 | Subject · Your Name · Your Email · Purpose(드롭다운) · Body, 모두 필수 + 제출 단추 | 화면 |
| 보내면 감사 화면 | `thank_you_text`가 나온다 (`form_page_landing.html`) | **보낸 뒤 비교** |
| 제출이 DB에 남는다 | 현재 1건 | 코드 |
| 메일 발송 | 받는 사람 us@example.com · 보내는 사람 you@example.com · 제목 「Contact message from Wagtail Demo site」, 개발 설정은 콘솔 출력 | 코드 |
| 오류 표시 | 템플릿은 `subject` 오류만 보여 준다(다른 필드 오류는 안 보임) — 지금 동작 그대로 | 코드 |

## 7. 그 밖의 화면
| 기능 | 기준 | 확인 |
|---|---|---|
| 홈 | 히어로(이미지 · 제목 · hero_text · CTA→About) + 프로모 + 추천 섹션 3개(Breads 4개 · Locations 3개 · Blog 6개) | 코드 |
| Gallery | 이미지 11개(컬렉션 Bakeries) | 화면 |
| About | 본문 | 화면 |
| `/sitemap.xml` | 200 | 화면 |
| 이미지 | `/media/images/…` 변환본(`fill-…`)이 나온다 | 코드 |
| 404 화면 | 메뉴 포함 | 화면 |

## 8. 외부 연동 API
| 기능 | 기준 | 확인 |
|---|---|---|
| `/api/v2/pages/` | `meta.total_count` 30, 한 번에 20개 | 화면 |
| 항목 이름 | `id` · `meta.{type, detail_url, html_url, slug, first_published_at, locale}` · `title` | 화면 |
| 값 예(홈) | `id` 60 · `type` base.HomePage · `html_url` http://127.0.0.1:8000/ · `slug` home · `first_published_at` 2019-02-10T16:24:31.388000Z · `locale` en | 화면 |
| `html_url`·`detail_url`의 주소 | 8040으로 접속해도 `127.0.0.1:8000`(사이트 레코드 값) | 화면 |
| `?type=blog.BlogPage` | 6개 | 화면 |
| `?tags=` 같은 모델 필드 | 지금도 지원 안 함(400 「not an operation or a recognised field」) — 새로 생기면 안 된다는 뜻이 아니라, 지금 동작 기록 | 화면 |
| `/api/v2/images/` | `total_count` 37 | 화면 |
| `/api/v2/documents/` | `total_count` 0 | 화면 |
| `api_fields`를 정의한 곳 없음 | 기본 필드만 나간다 (`api.py:1-17`) | 코드 |

## 9. 데이터 (DB `bakerydemodb`)
| 항목 | 건수 |
|---|---|
| 페이지 | Root 1 · HomePage 1 · StandardPage 1 · GalleryPage 1 · FormPage 1 · BlogIndexPage 1 · BlogPage 6 · BreadsIndexPage 1 · BreadPage 11 · LocationsIndexPage 1 · LocationPage 6 (비공개 0) |
| 이미지 | 37 (컬렉션: Root 6 · Bakeries 11 · Other 7 · BreadPage Images 13) |
| 태그 | 13 (blog 글에 붙은 8개가 목록에 나옴) |
| 원산지 25 · 빵 종류 18 · 재료 5 · People 4 · 글-저자 8 | |
| 푸터 문구 1 · 영업시간 42 · 문의 폼 필드 5 · 문의 제출 1 | |
| 문서 0 · 리다이렉트 0 · 검색 추천 0 · 로케일 1(en) | |
| 사이트 | 127.0.0.1:8000 (기본) |
| 검색 인덱스 | 72건 (올린 뒤 `update_index`로 다시 만든다) |
| 본문 블록 | paragraph 23 · image 9 · heading 3 · block_quote 1 · embed 0 |

## 올린 뒤 직접 열어서 비교할 것(브라우저)
- 좁은 창에서 ☰ 단추 열기/닫기, 드롭다운
- 매장 상세의 지도
- 문의 보내기 → 감사 화면 → (관리자에서) 제출 1건 늘었는지
