import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { 
  CLIENT_STAGE, 
  LEGACY_STAGE,
  ContractStatus,
  CONTRACT_STATUS,
  normalizeClientStage,
  ClientStage
} from '../core/modules/clients/domain/constants/status';

// Type guard for ContractStatus
function isContractStatus(value: string): value is ContractStatus {
  return (Object.values(CONTRACT_STATUS) as string[]).includes(value);
}

export interface NewClientData {
  name: string;
  industry: string;
  contactPerson: string;
  email: string;
  phone: string;
  location: string;
  contractStatus: ContractStatus;
  monthlyFee: number | string;
  instagramHandle?: string;
}

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (client: NewClientData) => void;
}

export function AddClientModal({ isOpen, onClose, onSave }: AddClientModalProps) {
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [contractStatus, setContractStatus] = useState<ContractStatus>(CLIENT_STAGE.LEAD);
  const [monthlyFee, setMonthlyFee] = useState<number | string>('未定');
  const [error, setError] = useState('');
  
  // Field-level validation errors (#1)
  const [nameError, setNameError] = useState('');
  const [contactPersonError, setContactPersonError] = useState('');
  const [emailError, setEmailError] = useState('');

  if (!isOpen) return null;

  // Validation helpers (#1)
  const validateName = (value: string) => {
    if (!value.trim()) {
      setNameError('クライアント名は必須です');
      return false;
    }
    setNameError('');
    return true;
  };

  const validateContactPerson = (value: string) => {
    if (!value.trim()) {
      setContactPersonError('クライアント担当者名は必須です');
      return false;
    }
    setContactPersonError('');
    return true;
  };

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError('メールアドレスは必須です');
      return false;
    }
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      setEmailError('有効なメールアドレスを入力してください');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // バリデーション
    const isNameValid = validateName(name);
    const isContactPersonValid = validateContactPerson(contactPerson);
    const isEmailValid = validateEmail(email);

    if (!isNameValid || !isContactPersonValid || !isEmailValid) {
      setError('入力内容を確認してください');
      return;
    }

    // P0-A: 保存前にcontractStatusを正規化（SSOT汚染防止）
    const { stage: normalizedStage, warnings } = normalizeClientStage(contractStatus);
    
    if (warnings.length > 0) {
      warnings.forEach(w => console.warn(`[AddClientModal] ${w}`));
    }
    
    // unknown値は保存しない（SSOT汚染完全防止）
    // 注: UI選択肢から選ぶ限り発生しない（異常系のみ）
    if (!normalizedStage) {
      console.error(`[AddClientModal] Cannot save unknown contract status: ${contractStatus}`);
      return; // 保存を中止（UI表示なし・Mode A厳守）
    }

    try {
      // 保存（正規化済みSSOT値のみ）
      onSave({
        name: name.trim(),
        industry: industry.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        location: location.trim(),
        contractStatus: normalizedStage, // 正規化済みのClientStageのみ保存
        monthlyFee,
      });

      // リセット
      setName('');
      setIndustry('');
      setContactPerson('');
      setEmail('');
      setPhone('');
      setLocation('');
      setContractStatus(CLIENT_STAGE.LEAD);
      setMonthlyFee('未定');
      setError('');
      setNameError('');
      setContactPersonError('');
      setEmailError('');
      onClose();
    } catch (error) {
      console.error('Error saving client:', error);
      setError('クライアントの保存に失敗しました');
    }
  };

  const handleCancel = () => {
    setName('');
    setIndustry('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setLocation('');
    setContractStatus(CLIENT_STAGE.LEAD);
    setMonthlyFee('未定');
    setError('');
    setNameError('');
    setContactPersonError('');
    setEmailError('');
    onClose();
  };

  const handleContractStatusChange = (value: string) => {
    if (isContractStatus(value)) {
      setContractStatus(value);
    } else {
      // Unknown value: fallback to LEAD (safe default, no UI change)
      console.warn(`[AddClientModal] Unknown contract status: ${value}, defaulting to LEAD`);
      setContractStatus(CLIENT_STAGE.LEAD);
    }
  };

  // Form validation check for submit button (#5)
  const isFormValid = name.trim() !== '' && contactPerson.trim() !== '' && email.trim() !== '';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md shadow-lg">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl text-foreground">新規クライアント追加</h2>
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* フォーム */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* エラー表示 */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-lg">
              <AlertCircle className="size-4 text-destructive" />
              <span className="text-sm text-destructive">{error}</span>
            </div>
          )}

          {/* 1. クライアント名（必須） */}
          <div>
            <label htmlFor="name" className="block text-sm text-foreground mb-1">
              クライアント名 <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={(e) => validateName(e.target.value)}
              className={`w-full px-3 py-2 bg-background border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                nameError ? 'border-destructive' : 'border-border'
              }`}
              placeholder="例: 株式会社サンプル"
              required
            />
            {nameError && (
              <span className="text-xs text-destructive mt-1 block">{nameError}</span>
            )}
          </div>

          {/* 2. クライアント担当者名（必須） */}
          <div>
            <label htmlFor="contactPerson" className="block text-sm text-foreground mb-1">
              クライアント担当者名 <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="contactPerson"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              onBlur={(e) => validateContactPerson(e.target.value)}
              className={`w-full px-3 py-2 bg-background border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                contactPersonError ? 'border-destructive' : 'border-border'
              }`}
              placeholder="例: 田中 太郎"
              required
            />
            {contactPersonError && (
              <span className="text-xs text-destructive mt-1 block">{contactPersonError}</span>
            )}
          </div>

          {/* 3. 業種（任意） - #3 datalist追加 */}
          <div>
            <label htmlFor="industry" className="block text-sm text-foreground mb-1">
              業種
            </label>
            <datalist id="industry-suggestions">
              <option value="美容・コスメ" />
              <option value="飲食・フード" />
              <option value="IT・テック" />
              <option value="アパレル・ファッション" />
              <option value="不動産" />
              <option value="教育・スクール" />
              <option value="医療・ヘルスケア" />
              <option value="金融・保険" />
              <option value="旅行・観光" />
              <option value="エンターテイメント" />
            </datalist>
            <input
              type="text"
              id="industry"
              list="industry-suggestions"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="例: 美容・コスメ"
            />
          </div>

          {/* 4. メールアドレス（必須） - #2 追加 */}
          <div>
            <label htmlFor="email" className="block text-sm text-foreground mb-1">
              メールアドレス <span className="text-destructive">*</span>
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={(e) => validateEmail(e.target.value)}
              className={`w-full px-3 py-2 bg-background border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 ${
                emailError ? 'border-destructive' : 'border-border'
              }`}
              placeholder="例: tanaka@example.com"
              required
            />
            {emailError && (
              <span className="text-xs text-destructive mt-1 block">{emailError}</span>
            )}
          </div>

          {/* 5. 電話番号（任意） */}
          <div>
            <label htmlFor="phone" className="block text-sm text-foreground mb-1">
              電話番号
            </label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="例: 03-1234-5678"
            />
          </div>

          {/* 6. 契約状況（任意） */}
          <div>
            <label htmlFor="contractStatus" className="block text-sm text-foreground mb-1">
              契約状況
            </label>
            <select
              id="contractStatus"
              value={contractStatus}
              onChange={(e) => handleContractStatusChange(e.target.value)}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={CLIENT_STAGE.LEAD}>リード</option>
              <option value={LEGACY_STAGE.PROPOSAL}>提案中</option>
              <option value={LEGACY_STAGE.NEGOTIATING}>商談中</option>
              <option value={CLIENT_STAGE.CONTRACTED}>契約済</option>
              <option value={CLIENT_STAGE.ACTIVE}>活動中</option>
            </select>
          </div>

          {/* 7. 提案料金（任意） */}
          <div>
            <label htmlFor="monthlyFee" className="block text-sm text-foreground mb-1">
              提案料金
            </label>
            <input
              type="text"
              id="monthlyFee"
              value={monthlyFee}
              onChange={(e) => {
                const val = e.target.value;
                // 数字のみの場合は数値に変換、それ以外はそのまま
                if (val === '' || val === '未定') {
                  setMonthlyFee('未定');
                } else if (/^\d+$/.test(val)) {
                  setMonthlyFee(Number(val));
                } else {
                  setMonthlyFee(val);
                }
              }}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              placeholder="未定"
            />
          </div>

          {/* ボタン */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 px-4 py-2 bg-muted/50 text-foreground rounded-lg hover:bg-muted transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className={`flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg transition-colors ${
                isFormValid 
                  ? 'hover:bg-primary/90' 
                  : 'opacity-50 cursor-not-allowed'
              }`}
            >
              追加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}