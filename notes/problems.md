# 차이 분석 · 푼 문제 고르기 — 지금 판(2022) vs 목표(Wagtail 8.1 · Django 6 · Python 3.12)

지금: Wagtail 2.16 · Django 4.0 · Python 3.10 · jQuery 1.12 · Bootstrap 3.3 · 테스트 0개.
근거 줄 번호는 `bakerydemo/bakerydemo/` 기준(`requirements/` · `runtime.txt`는 저장소 루트).
확인 한계: 「제거된 버전」은 Wagtail 5~7 변경 사항 기준의 지식이다. 8.1 릴리스 노트로 한 번 더 확인한다(「확인 필요」).
지킬 기능은 `notes/keep.md`를 기준으로 한다.

## 1. 올리기를 막는 것 (서버가 안 뜨거나 migrate가 실패)
| # | 막는 것 | 근거 | 조치 |
|---|---|---|---|
| A1 | 버전 핀이 모두 옛 버전 | `requirements/base.txt:1-5`, `runtime.txt:1` | 핀을 새로 정하고 Python 3.12 가상환경을 만든다 |
| A2 | 배포용 패키지가 3.12에서 설치될지 모름 | `requirements/production.txt:2-15` (uwsgi · psycopg2<3 · boto3 1.9 · elasticsearch 5.5 …) | 추정 — 실제 설치로 확인. 배포 경로는 이번 범위에서 뺄지 결정 |
| A3 | `wagtail.core` 경로 제거(Wagtail 5.0) | `base/blocks.py:3` · `base/models.py:16-17` · `base/management/commands/load_initial_data.py:8` · `base/templatetags/navigation_tags.py:3` · `blog/models.py:14-15` · `breads/models.py:10-11` · `locations/models.py:9,11` · `search/views.py:5` · `urls.py:9` · `settings/base.py:60` | `wagtail`, `wagtail.models` 등으로 바꾸고 앱 등록은 `'wagtail'` |
| A4 | 옛 마이그레이션이 `wagtail.core`를 import | `base/migrations/0001·0002`, `blog/migrations/0001·0003`, `breads/migrations/0001·0003`, `locations/migrations/0001·0003` (8개 파일, 36줄) | import만 고친다(스키마는 건드리지 않는다) |
| A5 | 패널 클래스 제거(Wagtail 5.0) | `base/models.py:8,19` · `blog/models.py:13,16,18` · `breads/models.py:7,14` · `locations/models.py:10,13` | `wagtail.admin.panels`의 `FieldPanel` 등으로 통일 |
| A6 | `wagtail.contrib.modeladmin` 제거(Wagtail 6.0) | `base/wagtail_hooks.py:1-2,71-72` · `settings/base.py:57` | `wagtail-modeladmin` 패키지 또는 스니펫 뷰셋으로 이전 |
| A7 | `wagtailfontawesome` 호환 | `settings/base.py:65` · `templates/includes/head.html:30-31` · `requirements/base.txt:4` | 호환 안 되면 모든 유저 화면이 실패 — 대체 방법 결정(확인 필요) |
| A8 | `debug_toolbar` 무조건 의존 | `urls.py:5,24` · `settings/base.py:66,78` · `requirements/base.txt:5` | 개발 전용으로 조건 처리 또는 새 버전으로 |
| A9 | StreamField 저장 방식(텍스트 → JSON) | `base/models.py:124,174,306,350` · `blog/models.py:70` · `breads/models.py:101` · `locations/models.py:142` | 본문 데이터가 걸린 일이다. 공식 경로의 변환 마이그레이션 필요(확인 필요) |
| A10 | 한 번에 점프 불가 | DB `bakerydemodb`가 2.16 스키마 | 중간 버전을 거치는 순서를 정한다 |

## 2. 올리면 깨질 수 있는 기능 (기동은 됨)
| # | 기능 | 위험 | 근거 |
|---|---|---|---|
| B1 | 메뉴 강조 · 이동 경로 · 제목/SEO | 템플릿이 `self`에 의존 — `self`가 빠지면 조용히 비거나 실패(확인 필요) | `base.html:7,12` · `includes/header.html:27` · `includes/head.html:16-23` · `blog/blog_page.html:6` · `base/gallery_page.html:5` · `locations/location_page.html:14` · `base/templatetags/navigation_tags.py:81` |
| B2 | 검색 결과 | DB 검색 백엔드가 바뀌어 결과 집합·순서가 달라질 수 있고, `update_index`가 필요 | `settings/base.py:179-181` · `search/views.py:26-36` |
| B3 | 검색어 기록 | `Query` 모델 위치·동작 확인 필요 | `search/views.py:6,38-41` |
| B4 | 매장 영업 상태 | 시간대 없는 `datetime.now()`, `get()`이 `DoesNotExist`만 잡음, `closed` 미사용 — **지금 동작 그대로** 유지 | `locations/models.py:186-190` |
| B5 | 날짜 · 시간 표시 형식 | `USE_L10N`은 Django 5.0에서 제거 — 「9 a.m.」「March 21, 2019」 꼴이 바뀔 수 있다 | `settings/base.py:152` · `locations/location_page.html:51-56` · `blog/blog_index_page.html:38-40` |
| B6 | 이미지 `alt` | `{{ image.alt }}` 값 규칙 변경 가능(확인 필요) | `base/include/header.html:9` · `blog/blog_index_page.html:31` · `breads/breads_index_page.html:22` · `locations/locations_index_page.html:22` |
| B7 | 외부 연동 API 응답 | `api_fields` 없음 → 새 버전이 기본 항목을 바꾸거나 더하면 「항목 이름이 그대로」가 깨짐. `html_url`은 사이트 레코드(127.0.0.1:8000)에서 나옴 | `api.py:1-17` |
| B8 | 블로그 태그 링크 | URL을 문자열로 직접 만듦 | `blog/models.py:118-119` |
| B9 | 빵 목록 페이지 링크 | `?page=&page=N` 꼴 | `templates/includes/pagination.html:19` |
| B10 | 템플릿 경로 | 상대경로 — 서버를 켜는 위치에 따라 달라짐 | `settings/base.py:97` |
| B11 | 모바일 ☰ 메뉴 | jQuery 1.12 + Bootstrap 3에 의존 — 이 파일을 건드리면 깨짐 | `templates/includes/header.html:7-8` · `templates/base.html:42-43` |
| B12 | 안전망 없음 | 테스트 0개 — 위 항목이 고쳐졌는지 확인할 방법이 없다 | `bakerydemo/` 전체 |

## 3. 문제 고르기 — 이번에 풀 것
고르는 기준: ① 안 풀면 서버가 안 뜬다 ② 지킬 기능(`keep.md`)과 바로 이어진다 ③ 뒤 단계의 안전망이 된다.

| 순서 | 풀 문제 | 이유 |
|---|---|---|
| 1 | **B12 테스트(안전망)** — `keep.md`의 화면 · API · 데이터를 업그레이드 전에 테스트와 기준값(JSON)으로 만든다 | 나머지 모든 문제의 성공 여부를 가르는 기준이다. 먼저 해야 한다 |
| 2 | **A10 업그레이드 순서** 정하기 + A1 버전 핀 · Python 3.12 환경 | 길을 정해야 A3~A9를 어느 판에서 풀지 정해진다 |
| 3 | **A9 StreamField 데이터 변환** | 「DB의 페이지와 이미지가 그대로」(request.md)를 직접 지키는 일. 가장 위험하다 |
| 4 | **A3 · A4 · A5 import 이전** (`wagtail.core` · 패널 · 마이그레이션 import) | 기계적이지만 범위가 넓다. 기동 조건 |
| 5 | **A6 modeladmin · A7 wagtailfontawesome · A8 debug_toolbar** | 기동 조건. A7은 유저 화면 전체에 걸린다 |
| 6 | **B1 · B2 · B5 · B7** — `self` · 검색 · 날짜/시간 형식 · API 응답 | 지킬 기능에 직접 걸린다. 테스트(1)로 차이를 잡아 푼다 |

## 4. 이번에 풀지 않는 것
| 문제 | 이유 |
|---|---|
| A2 배포용 패키지 | 유저 기능이 아니다. 로컬 실행 기준으로 먼저 올린다 |
| B3 · B4 · B6 · B8 · B9 · B10 | 테스트(1)에서 차이가 나면 그때 푼다. B4는 「지금 동작 그대로」가 목표다 |
| B11 jQuery · Bootstrap 교체 | 지킬 기능은 ☰ 메뉴의 **동작**이다. 프런트엔드 현대화는 범위 밖이다 |
| SECRET_KEY · Google 지도 키 하드코딩 | 이번 요청(버전 올리기)과 다른 일이다. 따로 알린다 |

## 5. 정해 둘 것(사람이 결정)
- A7 wagtailfontawesome이 새 버전에서 안 되면: 아이콘 CSS를 자체 파일로 바꿀지.
- A6 modeladmin을 별도 패키지로 둘지, 스니펫으로 옮길지(관리자 메뉴 모양이 바뀐다).
