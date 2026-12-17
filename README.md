# manabi-mirai — 小学校 単元つながりマップ

小学校の全教科の単元を、達成目標と前提単元（`前提単元ID`）でつないだデータ [`elementary_units.csv`](elementary_units.csv) と、そのつながりをグラフで見る [`jorney.html`](jorney.html)（単元つながりマップ）です。

CSV の列：`ID, 教科, 学年, 領域, 単元, 達成目標, 前提単元ID`（前提が複数あるときは `;` で区切ります）

トップページ [`index.html`](index.html) は、単元を「わかる」でクリアすると次の単元が解放されていく、すごろく風の学習ジャーニーです。

単元ごとの学習アプリは `contents/<単元ID>/index.html` に置きます（例：[`contents/MA001/`](contents/MA001/)）。置いてある単元には、マップとジャーニーに「▶ あそぶ」リンクが自動で表示されます。

ローカルで動かすとき：このフォルダで `python3 -m http.server` を実行し、http://localhost:8000/ を開きます。

## 参考リンク：小学校の学びのコンテンツをオープンに公開しているプロジェクト

ライセンスは 2026年12月時点で確認したものです。使う前に各サイトで最新の条件を確かめてください。

### 学習指導要領・教科書・単元のオープンデータ（国内）

| プロジェクト | 内容 | 公開形式・ライセンス |
| --- | --- | --- |
| [学習指導要領コード（文部科学省）](https://www.mext.go.jp/a_menu/other/data_00002.htm) | 小学校などの学習指導要領の各項目に付いたコード表（全バージョン） | Excel / CSV |
| [文部科学省 教育データ標準](https://www.mext.go.jp/a_menu/other/data_00001.htm) | 学習指導要領コードの最新版など、教育データの標準 | Excel / CSV など |
| [学習指導要領LOD](https://w3id.org/jp-cos/)（[GitHub](https://github.com/jp-cos/jp-cos.github.io)） | 学習指導要領・教育要領の内容とコードを Linked Open Data にしたもの | RDF / SPARQL |
| [教科書LOD](https://w3id.org/jp-textbook/)（[GitHub](https://github.com/jp-textbook/jp-textbook.github.io)） | 検定教科書と、その単元（単元LOD）。各単元は学習指導要領LODの細目にリンクしている | RDF / SPARQL |
| [visualize-textbook-unit](https://github.com/edudata-plus/visualize-textbook-unit)（[デモ](https://edudata-plus.github.io/visualize-textbook-unit/)） | 教科書LOD・学習指導要領LODを使った単元の可視化デモ | GitHub（ライセンス表記なし） |
| [小学校を中心としたプログラミング教育ポータル（文部科学省）](https://www.mext.go.jp/miraino_manabi/content/270.html) | 小学校のプログラミング教育の指導案・事例 | 出典を示せば複製・改変・商用利用可 |
| [知財創造教育推進コンソーシアム（内閣府）](https://www.cas.go.jp/jp/seisakukaigi/titeki2/tizaikyouiku/program.html) | 教科・学年ごとに整理した教材・指導案 | CSV / PDF |

### 学習指導要領を扱うオープンソースのアプリ（国内）

| プロジェクト | 内容 | ライセンス |
| --- | --- | --- |
| [CurriculumSearch](https://github.com/shirasu1214/CurriculumSearch) | 小学校学習指導要領解説の検索アプリ | AGPL-3.0 |
| [digital-yoryo](https://github.com/tokkatsu-web/digital-yoryo) | デジタル学習指導要領（小学校）：引く・くらべる・たどる | GitHub（ライセンス表記なし） |
| [courseofstudy4highschool2022japan](https://github.com/furuhashilab/courseofstudy4highschool2022japan) | 高等学校学習指導要領（地理・歴史）のリポジトリ。構造化の参考に | Unlicense |

### 単元・スタンダードのつながり（前提関係）を公開しているプロジェクト（海外）

| プロジェクト | 内容 | ライセンス |
| --- | --- | --- |
| [Learning Commons Knowledge Graph](https://github.com/learning-commons-org/knowledge-graph)（[開発者向け](https://learningcommons.org/for-developers)） | 米国の学習スタンダード間の前提関係（prerequisite / builds towards）をグラフで公開。API・MCP サーバーあり | 独自（リポジトリ参照） |
| [Open Ed Graph（UT Austin）](https://mapping.oden.utexas.edu/projects/open-ed-graph) | 学習成果を細かく分け、前提関係でつないだグラフ（主に高校数学） | サイト参照 |
| [Oak Curriculum API（英国 Oak National Academy）](https://open-api.thenational.academy/)（[GitHub](https://github.com/oaknational)） | 初等〜中等の単元・授業・小テストのデータを API と一括ダウンロードで公開 | コンテンツ OGL v3.0（CC BY 4.0 と互換）、コード MIT |

### オープンな教材・学習プラットフォーム（海外）

| プロジェクト | 内容 | ライセンス |
| --- | --- | --- |
| [IM K–5 Math（Illustrative Mathematics）](https://illustrativemathematics.org/math-curriculum/k-5-math/) | 幼稚園〜小5の算数カリキュラム（単元・授業・課題） | 旧版 CC BY 4.0 / v.360 は CC BY-NC 4.0 |
| [Kolibri（Learning Equality）](https://github.com/learningequality/kolibri) | オフラインで使える学習プラットフォームと教材ライブラリ | MIT |
| [PhET Interactive Simulations](https://phet.colorado.edu/)（[GitHub](https://github.com/phetsims)） | 算数・理科のインタラクティブなシミュレーション（日本語あり） | コンテンツ CC BY 4.0 / コード GPL・MIT |
| [Scratch](https://github.com/scratchfoundation/scratch-gui) | 小学校のプログラミング教育でよく使われるビジュアルプログラミング環境 | AGPL-3.0 など |
