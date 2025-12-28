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
        if import_path.startswith('@') or not import_path.startswith('.'):
            return 'node_modules'  # node_modulesからのimportは存在すると仮定
    
    return None

def check_imports():
    """すべてのファイルのimportをチェック"""
    src_dir = 'src'
    files = []
    
    # すべての.ts, .tsxファイルを取得
    for ext in ['**/*.ts', '**/*.tsx']:
        files.extend(glob.glob(os.path.join(src_dir, ext), recursive=True))
    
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
                    missing_imports.append((file_path, imp))
                elif resolved == 'node_modules':
                    continue  # node_modulesからのimportはスキップ
                elif not os.path.exists(resolved) and not os.path.isdir(resolved):
                    missing_imports.append((file_path, imp))
        
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
    
    return missing_imports

if __name__ == '__main__':
    missing = check_imports()
    
    if missing:
        print("=== 存在しないimport先のリスト ===\n")
        for file_path, import_path in sorted(missing):
            print(f"{file_path}")
            print(f"  -> {import_path}\n")
    else:
        print("すべてのimport先が存在します。")

