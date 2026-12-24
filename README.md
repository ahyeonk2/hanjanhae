# 한잔해

각자의 자리에서, 서로의 빈 잔을 채워주는 데스크톱 컴패니언.

![바탕화면 위에 떠 있는 작은 테이블에서 소주를 따르는 모습](docs/screenshot.png)

작업하는 동안 화면 한쪽에 작은 테이블이 떠 있습니다. 힘들 때 빈 잔을 눌러 혼잣말을 남기면, 누군가 읽고 술을 따라줍니다. 알림은 없습니다. 문득 화면 구석을 봤을 때 비어 있던 잔이 채워져 있을 뿐입니다.

## 써보기

- **맥 앱**: [Releases](https://github.com/ahyeonk2/hanjanhae/releases/latest)에서 dmg를 내려받으세요. 여는 방법은 릴리스 설명에 있습니다.
- **브라우저 데모**: https://ahyeonk2.github.io/hanjanhae/

지금은 데모 버전이라 다른 사용자 5명은 가상입니다. 남긴 혼잣말은 내 컴퓨터에만 저장됩니다.

| 하고 싶은 것 | 방법 |
|---|---|
| 혼잣말 남기기 | 빈 잔을 누르고 쓴 뒤 Enter |
| 옆자리 보기 | 테이블 누르기 |
| 따라주기 | 소주병을 다른 잔 위로 끌기 |
| 잔 비우기 | 채워진 내 잔 누르기 |
| 자리 옮기기 | 테이블 끌기 |
| 숨기기, 크기, 종료 | 메뉴바의 소주잔 아이콘 |

## 배포하기

**맥 앱**: Actions 탭 → **맥 앱 배포** → **Run workflow** → 버전을 적고 실행합니다. 끝나면 Releases에 애플 실리콘용과 인텔용 dmg가 올라갑니다. `v0.1.1` 같은 태그를 올려도 됩니다.

**브라우저 데모**: Settings → Pages → Source를 **Deploy from a branch**, 브랜치를 **main**, 폴더를 **/docs**로 두고 저장합니다.

## 개발

Node.js 22 이상이 필요합니다.

```sh
npm install
npm start                    # 실행
npm run package -- arm64     # 맥에서 dmg 만들기
```

- `app/`: Electron 앱. 그림과 인터랙션은 `index.html`, 투명 창과 메뉴바는 `main.js`
- `docs/`: 가짜 바탕화면 위에서 돌아가는 브라우저 데모
- `build/`: 아이콘과 패키징 스크립트

## 글꼴

[Galmuri](https://github.com/quiple/galmuri) (SIL Open Font License 1.1)
