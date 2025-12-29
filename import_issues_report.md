# Import先が存在しない問題のリスト

## 1. パスが間違っているimport（修正が必要）

### `src/core/modules/users/application/usecases/UserUsecase.ts`
- **現在のimport**: `../../../shared/domain/types/actor`
- **問題**: パスが1階層足りない
- **正しいパス**: `../../../../shared/domain/types/actor`
- **実際のファイル**: `src/core/shared/domain/types/actor.ts` (存在する)
- **修正方法**: `../../../` → `../../../../`

### `src/core/modules/users/infrastructure/repositories/UserRepository.ts`
- **問題1**: `../../../infrastructure/persistence/localStorage/storage`
- **問題**: パスが1階層足りない
- **正しいパス**: `../../../../infrastructure/persistence/localStorage/storage`
- **実際のファイル**: `src/core/infrastructure/persistence/localStorage/storage.ts` (存在する)
- **修正方法**: `../../../` → `../../../../`

- **問題2**: `../../../../utils/mockDatabase`
- **問題**: パスが1階層足りない
- **正しいパス**: `../../../../../utils/mockDatabase`
- **実際のファイル**: `src/utils/mockDatabase.ts` (存在する)
- **修正方法**: `../../../../` → `../../../../../`

## 2. ファイルが存在しないimport（ファイル作成またはimport削除が必要）

### `src/utils/supabase.ts`
- **現在のimport**: `./database.types`
- **解決パス**: `src/utils/database.types.ts`
- **状態**: ファイルが存在しない
- **対応**: 
  - `database.types.ts`ファイルを作成する
  - または、importを削除/修正する（型定義が不要な場合）

### `src/utils/clientData.ts`
- **現在のimport**: `../types/database.types`
- **解決パス**: `src/types/database.types.ts`
- **状態**: ファイルが存在しない
- **対応**: 
  - `src/types/database.types.ts`ファイルを作成する
  - または、importを削除/修正する（型定義が不要な場合）

## まとめ

### 修正が必要な項目
1. **パスが間違っている**: 3箇所
   - `UserUsecase.ts`: `../../../` → `../../../../`
   - `UserRepository.ts`: `../../../` → `../../../../` (storage)
   - `UserRepository.ts`: `../../../../` → `../../../../../` (mockDatabase)

2. **ファイルが存在しない**: 2箇所
   - `supabase.ts`: `./database.types` → ファイル作成または削除
   - `clientData.ts`: `../types/database.types` → ファイル作成または削除

### 優先度
- **高**: パスが間違っているimport（3箇所）- これらは実行時エラーの原因になります
- **中**: ファイルが存在しないimport（2箇所）- 型定義ファイルなので、型チェック時にエラーになります
