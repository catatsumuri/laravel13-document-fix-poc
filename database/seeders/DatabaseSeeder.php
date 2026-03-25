<?php

namespace Database\Seeders;

use App\Models\Note;
use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Laravel API のレスポンス設計メモ',
            'content' => <<<'MARKDOWN'
# Laravel API のレスポンス設計メモ

## 概要

フロントエンドから扱いやすい API を作るには、レスポンスの形を早い段階でそろえておくのが重要です。
特に一覧 API と詳細 API で構造が揺れると、表示側の条件分岐が増えて保守しづらくなります。

## ルール

- `data` に本体を入れる
- `meta` にページネーションや補助情報を入れる
- エラー時は `message` と `errors` を返す
- 日時は ISO 8601 で統一する

## 例

```json
{
  "data": {
    "id": 42,
    "title": "API Design",
    "status": "published"
  },
  "meta": {
    "requested_at": "2026-03-25T09:30:00Z"
  }
}
```

## 補足

Eloquent Resource を使うと、レスポンスの責務をコントローラから分離できます。
また、フロントエンドで型定義を共有する場合は、キー名の命名規則も合わせて決めておくと運用しやすいです。
MARKDOWN,
        ]);

        Note::query()->create([
            'user_id' => $user->id,
            'title' => 'Kubernets 導入じのメモ',
            'content' => <<<'MARKDOWN'
# Kubernets 導入じのメモ

## まえがき

社内サビスを Kubernets にのせると、デプロイの自動化やスケーリンぐが楽になります。
ただし最初から全部をマイクロさーびす化すると、運用がかなりふくざつになります。

## まずやること

- Deployment と Service のやくわりをりかいする
- ConfigMap と Secret のつかい分けをきめる
- liveness probe と readiness probe をちゃんとせっていする
- ログの集約先を先にきめておく

## ハマりやすい点

1. Pod の再起動りゆうがわからず、しょうがい調査に時間がかかる
2. Ingress の設定をコピペして、ぱすのルールがずれてしまう
3. CPU とメモリの request / limit をざっくり入れて、ノードが圧迫される

## まとめ

Kubernets はべんりですが、導入しょきは監視と可観測性をいっしょに作らないとつらいです。
小さく始めて、マニフェストの意味を一つずつ確認しながら進めるのがあんぜんです。
MARKDOWN,
        ]);
    }
}
