import os
import re
import glob
from pathlib import Path

def resolve_import_path(base_file, import_path):
    """importパスを解決して実際のファイルパスを返す"""
    base_dir = os.path.dirname(base_file)
    
    # 相対パスの場合
    if import_path.startswith('.'):
        # 相対パスを解決
        resolved = os.path.normpath(os.path.join(base_dir, import_path))
        
        # 拡張子なしの場合、.ts, .tsx, /index.ts, /index.tsxを試す
        extensions = ['.ts', '.tsx']
        index_files = ['/index.ts', '/index.tsx']
        
        # まず拡張子付きで試す
        for ext in extensions:
            full_path = resolved + ext
            if os.path.exists(full_path):
                return full_path
        
        # 次にindex.ts/index.tsxを試す
        for idx_file in index_files:
            full_path = resolved + idx_file
            if os.path.exists(full_path):
                return full_path
        
        # ディレクトリとして存在するか（index.ts/index.tsxがある可能性）
        if os.path.isdir(resolved):
            # ディレクトリ内にindex.tsまたはindex.tsxがあるか確認
            for idx_file in ['index.ts', 'index.tsx']:
                idx_path = os.path.join(resolved, idx_file)
                if os.path.exists(idx_path):
                    return idx_path
            # ディレクトリが存在するがindexファイルがない場合もOKとする
            return resolved
        
        # ファイルとして存在しない
        return None
    else:
        # node_modulesからのimportはスキップ
        return 'node_modules'
    
    return None

def check_imports():
    """すべてのファイルのimportをチェック"""
    src_dir = 'src'
    files = []
    
    # すべての.ts, .tsxファイルを取得（archiveを除外）
    for ext in ['**/*.ts', '**/*.tsx']:
        all_files = glob.glob(os.path.join(src_dir, ext), recursive=True)
        # archiveディレクトリを除外
        files.extend([f for f in all_files if 'archive' not in f])
    
    missing_imports = []
    
    for file_path in files:
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # import文を抽出
            import_pattern = r"from\s+['\"](.+?)['\"]"
            imports = re.findall(import_pattern, content)
            
            for imp in imports:
                # node_modulesからのimportはスキップ
                if not imp.startswith('.'):
                    continue
                
                resolved = resolve_import_path(file_path, imp)
                
                if resolved is None:
                    # 詳細情報を追加
                    base_dir = os.path.dirname(file_path)
                    attempted = os.path.normpath(os.path.join(base_dir, imp))
                    missing_imports.append({
                        'file': file_path,
                        'import': imp,
                        'attempted_path': attempted
                    })
                elif resolved == 'node_modules':
                    continue
                elif not os.path.exists(resolved) and not os.path.isdir(resolved):
                    missing_imports.append({
                        'file': file_path,
                        'import': imp,
                        'attempted_path': resolved
                    })
        
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
    
    return missing_imports

if __name__ == '__main__':
    missing = check_imports()
    
    if missing:
        print("=== 存在しないimport先のリスト ===\n")
        for item in sorted(missing, key=lambda x: x['file']):
            print(f"ファイル: {item['file']}")
            print(f"  import: {item['import']}")
            print(f"  解決されたパス: {item['attempted_path']}")
            print()
    else:
        print("すべてのimport先が存在します。")

