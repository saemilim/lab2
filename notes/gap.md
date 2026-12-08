# 차이 분석 — Wagtail 8.1 · Django 6 · Python 3.12 업그레이드 위험 조사

지금: Wagtail 2.16.3 · Django 4.0.10 · Python 3.10. 목표: Wagtail 8.1 · Django 6 · Python 3.12.
고치지도 설치하지도 않고 조사만 했다. 설치된 판은 `py -3.12 ..\setup\kituv.py pip list -p .venv`로 읽었고, 공식 문서와 PyPI는 하위 에이전트 3개가 가져왔다. 줄 번호는 `bakerydemo/` 기준이고, `bakerydemo/bakerydemo/`의 파일은 파일명만 적었다.
조사일: 2026-12-08. 지킬 기능은 `notes/keep.md`, 요청은 `notes/request.md`.

확인 상태: **문서** = 공식 문서에 적힘 · **관찰** = 직접 읽거나 실행해 봄 · **추측** = 직접 확인 못 함.

## 결론
- 조합 자체는 가능하다. Wagtail 8.1은 Django 5.2·6.0·6.1과 Python 3.11~3.15를 지원하고, Django 6.0은 Python 3.12~3.14를 지원한다.
- 지금 상태로는 하나도 호환되지 않는다. Python 3.10, Django 4.0, Wagtail 2.16.3에 핀과 코드가 모두 묶여 있다.
- 문서는 「한 번에 한 feature 릴리스씩」 올리라고 권한다. 2.16에서 최신으로의 점프 가능 여부는 문서에 없다. 3.0 · 5.0 · 6.0의 변경은 순서에 얽혀 있다.
- 장기 위험: 8.1 노트에 따르면 `wagtail.api.v2`는 8.2부터 경고를 내고 9.0에서 제거된다. 외부 연동 API(`keep.md` 8번)가 걸려 있다.

## 설치된 판 (`pip list`)
wagtail 2.16.3 · django 4.0.10 · django-modelcluster 5.3 · django-taggit 2.1.0 · django-treebeard 4.7.1 · django-filter 21.1 · djangorestframework 3.15.1 · django-debug-toolbar 3.8.1 · wagtailfontawesome 1.1.4 · django-dotenv 1.4.1 · pillow 9.5.0 · willow 1.4.1 · telepath 0.3.1 · draftjs-exporter 2.1.7 · beautifulsoup4 4.9.3 · setuptools 81.0.0 · pytz 2026.6

## 표

| 구분 | 막는 것 / 위험 | 근거 | 영향받는 `keep.md` 기능 | 상태 |
|---|---|---|---|---|
| 패키지 | **Python 3.10** (막음). Wagtail 8.1은 3.10을 더 이상 지원하지 않고, Django 6.0은 3.12 이상을 요구한다 | `runtime.txt:1` (python-3.10.2). 8.1 노트 「Python 3.10 is no longer supported」, 지원표(upgrading) | 전체 | 문서 |
| 패키지 | **Django 핀** (막음). Wagtail 8.1이 Django 5.2·6.0·6.1을 요구하는데 핀은 4.0.x | `requirements/base.txt:1` (`Django>=4.0,<4.1`), 설치 4.0.10 | 전체 | 문서 |
| 패키지 | **Wagtail 핀** (막음) | `requirements/base.txt:3` (`wagtail>=2.16,<2.17`), 설치 2.16.3 | 전체 | 관찰 |
| 패키지 | **업그레이드 경로**. 문서는 「한 번에 한 feature 릴리스씩」이라 하고, 2.16에서 최신으로의 점프 가능 여부는 말하지 않는다. LTS 경유 필수라는 말도 없다. LTS는 5.2·7.0이 명시돼 있다 | upgrading 문서 | 전체 | 문서 |
| 패키지 | **wagtailfontawesome 1.1.4** (막을 가능성 큼). PyPI 최신은 1.2.1(2020-01)이고 Django 버전 표기가 없다. 핀 `<1.2`는 최신판도 막는다. 서버 로그에서 이 패키지의 `wagtail_hooks.py:2`가 `pkg_resources`를 불러 경고가 났다. 새 Python 3.12 가상환경엔 setuptools가 기본으로 없다 | `requirements/base.txt:4`, `settings/base.py:65`, 서버 로그, PyPI | 메뉴, 이동 경로, 푸터(아이콘) | 로그는 관찰, 3.12 동작은 **추측** |
| 패키지 | **django-debug-toolbar 3.8.1** (막음). Django 6.0 지원은 6.2.0부터다. 9.0.0은 Django 5.2 이상이 최소다 | `requirements/base.txt:5` (`<4`), `urls.py:5,24`, `settings/base.py:66,78`, 변경 기록 | 전체(시작 단계) | 문서 |
| 패키지 | **django-taggit 2.1.0**. 최신 7.0.0은 Django 5.2 이상을 요구한다. Wagtail 8.1이 요구하는 taggit 범위는 문서에 없다 | PyPI. `blog/models.py:7-10` (`ClusterTaggableManager`, `TaggedItemBase`) | 블로그 태그 | 요구 범위는 **추측** |
| 패키지 | **djangorestframework 3.15.1**. 최신 3.18.3은 Django 5.2·6.0·6.1을 요구한다. 설치된 3.15.1이 Django 6에서 되는지 확인 못 했다. API가 이 패키지 위에 서 있다 | 설치 목록, PyPI. `api.py:1-17` | 외부 연동 API | **추측** |
| 패키지 | **django-dotenv 1.4.1**. 마지막 릴리스 2017-12이고 분류에 Python 3.4까지만 있다. 3.12·Django 6 동작은 확인 못 했다 | `manage.py:5,9`, `bakerydemo/wsgi.py:12,16`, PyPI | 전체(시작 단계) | **추측** |
| 패키지 | **modelcluster 5.3, treebeard 4.7.1, django-filter 21.1, willow 1.4.1, telepath 0.3.1, draftjs-exporter 2.1.7, pillow 9.5.0, beautifulsoup4 4.9.3**. Wagtail 8.1이 요구하는 범위를 못 읽었다. modelcluster PyPI는 접속이 막혔고, 8.x 노트엔 최소 버전이 없다. pip이 새로 풀 것으로 본다 | 설치 목록. 문서 보고서 「Not stated」 | 전체 | **추측** |
| 패키지 | **modeladmin 대체 패키지 필요**. 6.0에서 앱이 제거됐고 대체는 `wagtail-modeladmin`이다. 이 패키지의 호환 범위는 못 읽었다(접속 막힘) | 6.0 노트 | 직접 영향 없음(관리자 화면). 시작은 막음 | 제거는 문서, 범위는 **추측** |
| 패키지 | **배포용 의존성**. `elasticsearch==5.5.3`과 백엔드 `elasticsearch5`는 6.0 전에 ES 7/8로 옮겨야 한다. 7.2에서 검색이 외부 Modelsearch 라이브러리로 이전됐다. `uwsgi`, `psycopg2<3`, `whitenoise<5.1`, `boto3==1.9.189`, `django-storages<1.9`, `dj-database-url==0.4.1`, `django_cache_url==2.0.0`의 Django 6·Python 3.12 호환은 확인 못 했다 | `requirements/production.txt:2-15`, `settings/production.py:54`, 6.0·7.2 노트 | 배포 시 전체 | ES는 문서, 나머지는 **추측** |
| 패키지 | **SQLite 최소 버전**. Django 5.1에서 3.31.0 이상으로 올랐다. 이 PC의 SQLite 버전은 확인 못 했다 | Django 5.1 노트. DB `bakerydemodb` | 데이터 | 요구는 문서, 환경은 **추측** |
| 코드 | **`wagtail.core` 경로 제거** (5.0). 14곳을 고쳐야 한다. 앱 등록 `'wagtail.core'`가 어떻게 되는지는 문서에 없다 | `base/blocks.py:3`, `base/models.py:16-17`, `base/management/commands/load_initial_data.py:8`, `base/templatetags/navigation_tags.py:3`, `blog/models.py:14-15`, `breads/models.py:10-11`, `locations/models.py:9,11`, `search/views.py:5`, `urls.py:9`, `settings/base.py:60`. 5.0 노트 | 전체 | 제거는 문서, 앱 등록은 **추측** |
| 코드 | **옛 마이그레이션이 `wagtail.core`를 import** (36줄, 8개 파일) | `base/migrations/0001·0002`, `blog/migrations/0001·0003`, `breads/migrations/0001·0003`, `locations/migrations/0001·0003` | 데이터 | 관찰(파일). 영향은 **추측** |
| 코드 | **패널 클래스 제거** (5.0). 대체는 `wagtail.admin.panels`다. `PageChooserPanel`은 5.0 제거 목록에 없고, `page_type` 등을 쓸 때만 필요하다고 한다 | `base/models.py:8,19`, `blog/models.py:13,16,18`, `breads/models.py:7,14`, `locations/models.py:10,13`. 3.0·5.0 노트 | 전체(import 실패) | 문서 |
| 코드 | **StreamField 변환**. 3.0에서 `use_json_field=True`와 마이그레이션이 도입됐고, 5.0에서 필수가 됐으며, 6.0에서는 효과가 없다. 변환을 3.x~5.x 사이에서 해야 한다는 뜻이다. 어느 판에서 할지는 문서에 명시가 없다 | `base/models.py:124,174,306,350`, `blog/models.py:70`, `breads/models.py:101`, `locations/models.py:142`. 3.0·5.0·6.0 노트 | 블로그·빵·매장·홈·About·문의 본문, 데이터 | 문서(경로 순서는 **추측**) |
| 코드 | **modeladmin 제거** (6.0). 시작 단계에서 ImportError가 난다 | `base/wagtail_hooks.py:1-2,71-72`, `settings/base.py:57`. 6.0 노트 | 직접 영향 없음. 시작은 막음 | 문서 |
| 코드 | **검색 `Query` 이동** (5.0). `wagtail.contrib.search_promotions`로 옮겨졌다. 그 앱은 이미 설치돼 있다 | `search/views.py:6,38-41`, `settings/base.py:44`. 5.0 노트 | 검색(기록) | 문서 |
| 코드 | **검색 백엔드 설정 `INDEX`** 가 8.0에서 `INDEX_PREFIX`로 바뀌었다. 옛 키가 남으면 어떻게 되는지는 문서에 없다. 7.2에서 검색 구현이 Modelsearch로 이전됐고, 결과·순서가 바뀔 수 있다 | `settings/base.py:179-182`, `search/views.py:26-36`. 8.0·7.2 노트 | 검색 | 문서. 결과 변화는 **추측** |
| 코드 | **저장소 설정 제거** (Django 5.1). `STATICFILES_STORAGE`, `DEFAULT_FILE_STORAGE`가 사라지고 `STORAGES`로 대체된다. 배포 설정에만 있다 | `settings/production.py:92,101,110`. Django 5.1 노트 | 배포 시 이미지·정적 파일 | 문서 |
| 코드 | **`USE_L10N` 제거** (Django 5.0). 남은 설정이 어떻게 되는지는 문서에 없다. 날짜·시간 표시 형식이 달라질 수 있다 | `settings/base.py:152`. Django 5.0 노트 | 블로그 게시일, 매장 영업시간 표기 | 제거는 문서, 영향은 **추측** |
| 코드 | **`DEFAULT_AUTO_FIELD`**. 6.0 기본값이 BigAutoField로 바뀌지만, 이 프로젝트는 AutoField로 고정돼 있어 영향이 없다 | `settings/base.py:91`. Django 6.0 노트 | 데이터 | 문서 |
| 코드 | **8.0 제거 항목은 안 씀**: userbar 훅, `TAG_LIMIT`, `submissions_list_view_class`, `format_html`, `pytz`, `force_text`, `ugettext`, `ajax_template` | 코드 검색에서 0건(`bakerydemo/` 전체) | — | 관찰 |
| 코드 | **외부 연동 API**. 기본 응답 항목이 새 버전에서 바뀌는지는 문서에 없다. 8.1은 v2 API를 8.2에서 경고, 9.0에서 제거한다고 예고한다 | `api.py:1-17`. 8.1 노트 | 외부 연동 API | 예고는 문서, 응답 변화는 **추측** |
| 코드 | **문의 폼**. 3.0에서 `AbstractEmailForm`이 보내는/받는 주소를 검증한다. 현재 값(us@example.com, you@example.com)이 통과하는지 확인 못 했다. 6.4의 필드 이름 중복 검사는 해당 없음(필드 5개, 이름 겹침 없음) | `base/models.py:342-367`. 3.0·6.4 노트 | 문의 | 문서. 통과 여부는 **추측** |
| 코드 | **사이트맵과 리다이렉트**. 8.1에서 i18n이 켜져 있으면 사이트맵에 모든 로케일이 들어가지만 로케일은 `en` 하나뿐이다. 리다이렉트 자동 생성 규칙도 바뀌었는데 리다이렉트는 0건이다 | `urls.py:22`, `settings/base.py:46,87`. DB `wagtailcore_locale` 1행. 8.1 노트 | 사이트맵 | 영향은 작다고 **추측** |
| 템플릿 | **`wagtailfontawesome` 태그**. 패키지가 안 되면 `base.html`을 쓰는 모든 화면에서 `{% load %}`가 실패한다 | `templates/includes/head.html:30-31` | 모든 화면 | **추측** |
| 템플릿 | **`self` 변수**: 제목, 메뉴 강조, 이동경로, 히어로 이미지. 8개 노트 어디에도 언급이 없다 | `base.html:7,12`, `includes/header.html:27`, `includes/head.html:16-23`, `blog/blog_page.html:6`, `base/gallery_page.html:5`, `locations/location_page.html:14`, `base/templatetags/navigation_tags.py:81` | 메뉴 강조, 이동 경로, 탭 제목 | **추측** |
| 템플릿 | **블록 템플릿의 `self`** | `blocks/image_block.html:4-5`, `blocks/blockquote.html:3-4`, `blocks/embed_block.html:3`, `blocks/paragraph_block.html:1`, `blocks/heading_block.html:6-13` | 블로그·매장 본문 | **추측** |
| 템플릿 | **`{{ image.alt }}`**. 렌디션의 alt 규칙이 바뀌는지는 문서에 없다 | `base/include/header.html:9`, `blog/blog_index_page.html:31`, `breads/breads_index_page.html:22`, `locations/locations_index_page.html:22` | 블로그·빵·매장 목록 | **추측** |
| 프런트 | **jQuery 1.12.4와 Bootstrap 3**. 로컬 정적 파일이고 Wagtail 업그레이드와 무관하다. 위험은 교체할 때뿐이다 | `templates/base.html:42-43`, `includes/head.html:27`, `includes/header.html:7-8` | ☰ 메뉴, 드롭다운 | 관찰(파일) |
| 프런트 | **Font Awesome 4.7 CSS 출처**. 이 패키지가 안 되면 푸터 아이콘과 홈 아이콘이 사라진다 | `includes/head.html:31`, `includes/footer.html:10-27`, `tags/breadcrumbs.html:11` | 푸터, 이동 경로 | **추측** |
| 프런트 | **지도**. 외부 Google Maps 스크립트와 코드에 박힌 키에 의존한다. 업그레이드와 무관하다 | `locations/location_page.html:109`, `settings/base.py` | 매장 상세 지도 | 관찰(파일) |
| 데이터 | **StreamField 7열**: 텍스트에서 JSON으로 변환해야 한다. 본문 블록은 paragraph 23 · image 9 · heading 3 · quote 1 | 위 「StreamField 변환」 행, DB | 모든 본문 화면 | 문서 |
| 데이터 | **문의 제출 1건**. 3.0에서 `form_data`가 JSONField로 바뀐다. 지금은 텍스트 JSON으로 저장돼 있다 | DB `wagtailforms_formsubmission` 1건. 3.0 노트 | 문의(제출 보존) | 문서 |
| 데이터 | **검색어 기록 3건과 일별 조회 테이블**. 5.0에서 모델이 옮겨졌고, 일별 조회수는 `copy_daily_hits_from_wagtailsearch` 명령으로 복사한다. 테이블이 어떻게 이전되는지는 문서에 없다 | DB `wagtailsearch_query` 3건, `wagtailsearch_querydailyhits`. 5.0 노트 | 검색(기록) | 명령은 문서, 이전 방식은 **추측** |
| 데이터 | **검색 인덱스 72건과 FTS 테이블**. 새 판에서는 다시 만들어야 한다 | DB `wagtailsearch_indexentry` 외 | 검색 | **추측** |
| 데이터 | **페이지 30개, 이미지 37개, 주소(slug)**. 마이그레이션이 보존하는지는 직접 확인 못 한다 | `keep.md` 9번, DB | 모든 화면 | **추측** |

## 확인하지 못한 것
- Wagtail 8.1이 요구하는 의존 패키지 범위(django-modelcluster 등)는 문서에 없었고, modelcluster와 wagtail-modeladmin PyPI는 접속이 막혀 못 읽었다.
- `self`와 `Rendition.alt`가 바뀌는지는 8개 노트에 없어서 「추측」으로 남겼다. 이 둘은 테스트로 확인해야 한다.
- Django 쪽은 `force_text`, `ugettext` 제거 여부가 페이지에 없었다. 코드에는 쓰는 곳이 없어 영향은 없다.

## 다음 단계
`keep.md` 기준값 테스트를 먼저 만든다. `self`와 `alt`, 검색 결과, API 응답처럼 「추측」으로 남은 위험이 가장 많이 몰려 있는 곳이 그쪽이다.
