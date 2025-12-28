import { useState } from 'react';
import { Building2, User, Mail, Phone, Link, MapPin, Users, Edit, AlertCircle } from 'lucide-react';

interface ClientBasicInfoProps {
  clientId: string;
  clientData: any;
  canEdit: boolean;
}

export function ClientBasicInfo({ clientId, clientData, canEdit }: ClientBasicInfoProps) {
  const [isEditingBasicInfo, setIsEditingBasicInfo] = useState(false);
  const [tempContactPerson, setTempContactPerson] = useState('');
  const [tempContactEmail, setTempContactEmail] = useState('');
  const [tempContactPhone, setTempContactPhone] = useState('');
  const [tempCompanyUrl, setTempCompanyUrl] = useState('');
  const [tempCompanyLocation, setTempCompanyLocation] = useState('');
  const [tempEmployeeCount, setTempEmployeeCount] = useState('');

  // 改善案 #4: リアルタイムバリデーション
  const [validationErrors, setValidationErrors] = useState<{
    contactEmail?: string;
    contactPhone?: string;
    companyUrl?: string;
  }>({});

  const validateEmail = (email: string): string | undefined => {
    if (!email) return undefined;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'メールアドレスの形式が正しくありません';
    }
    return undefined;
  };

  const validatePhone = (phone: string): string | undefined => {
    if (!phone) return undefined;
    const phoneRegex = /^[0-9-+()]{10,}$/;
    if (!phoneRegex.test(phone)) {
      return '電話番号の形式が正しくありません';
    }
    return undefined;
  };

  const validateUrl = (url: string): string | undefined => {
    if (!url) return undefined;
    try {
      new URL(url);
      return undefined;
    } catch {
      return 'URLの形式が正しくありません（例: https://example.com）';
    }
  };

  const handleEmailChange = (email: string) => {
    setTempContactEmail(email);
    const error = validateEmail(email);
    setValidationErrors(prev => ({
      ...prev,
      contactEmail: error
    }));
  };

  const handlePhoneChange = (phone: string) => {
    setTempContactPhone(phone);
    const error = validatePhone(phone);
    setValidationErrors(prev => ({
      ...prev,
      contactPhone: error
    }));
  };

  const handleUrlChange = (url: string) => {
    setTempCompanyUrl(url);
    const error = validateUrl(url);
    setValidationErrors(prev => ({
      ...prev,
      companyUrl: error
    }));
  };

  const hasValidationErrors = Object.values(validationErrors).some(error => error !== undefined);

  const handleSave = () => {
    if (hasValidationErrors) {
      return;
    }

    const { updateClientBasicInfo } = require('../utils/clientData');
    const success = updateClientBasicInfo(clientId, {
      contactPerson: tempContactPerson,
      contactEmail: tempContactEmail,
      contactPhone: tempContactPhone,
      companyUrl: tempCompanyUrl,
      companyLocation: tempCompanyLocation,
      employeeCount: tempEmployeeCount
    });
    
    if (success) {
      console.log('[ClientBasicInfo] 基本情報が更新されました');
      setIsEditingBasicInfo(false);
      window.location.reload();
    } else {
      console.error('[ClientBasicInfo] 基本情報の更新に失敗しました');
    }
  };

  return (
    <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-6 shadow-lg shadow-black/5 transition-all hover:shadow-xl hover:shadow-black/10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-card-foreground flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Building2 className="w-4 h-4 text-primary" strokeWidth={2.5} />
          </div>
          <span>基本情報</span>
        </h2>
        {!isEditingBasicInfo && canEdit && (
          <button
            onClick={() => {
              setIsEditingBasicInfo(true);
              setTempContactPerson(clientData.contactPerson);
              setTempContactEmail(clientData.contactEmail);
              setTempContactPhone(clientData.contactPhone);
              setTempCompanyUrl(clientData.companyUrl);
              setTempCompanyLocation(clientData.companyLocation);
              setTempEmployeeCount(clientData.employeeCount);
              setValidationErrors({});
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-primary bg-primary/5 hover:bg-primary/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-primary/20"
          >
            <Edit className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="font-medium">編集</span>
          </button>
        )}
      </div>
      
      {!isEditingBasicInfo ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-xs text-muted-foreground">担当者</span>
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-card-foreground">{clientData.contactPerson}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-border">
            <span className="text-xs text-muted-foreground">メール</span>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-primary">{clientData.contactEmail}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-muted-foreground">電話番号</span>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-card-foreground">{clientData.contactPhone}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-muted-foreground">企業URL</span>
            <div className="flex items-center gap-2">
              <Link className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-card-foreground">{clientData.companyUrl}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-muted-foreground">所在地</span>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-card-foreground">{clientData.companyLocation}</span>
            </div>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs text-muted-foreground">従業員数</span>
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={2} />
              <span className="text-sm text-card-foreground">{clientData.employeeCount}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground block mb-2">担当者</label>
            <input
              type="text"
              value={tempContactPerson}
              onChange={(e) => setTempContactPerson(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground hover:border-primary/50 transition-colors text-sm"
            />
          </div>
          
          {/* 改善案 #4: メールアドレスのリアルタイムバリデーション */}
          <div>
            <label className="text-xs text-muted-foreground block mb-2">メール</label>
            <input
              type="email"
              value={tempContactEmail}
              onChange={(e) => handleEmailChange(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground hover:border-primary/50 transition-colors text-sm ${
                validationErrors.contactEmail ? 'border-red-500' : 'border-border'
              }`}
            />
            {validationErrors.contactEmail && (
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-600">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{validationErrors.contactEmail}</span>
              </div>
            )}
          </div>
          
          {/* 改善案 #4: 電話番号のリアルタイムバリデーション */}
          <div>
            <label className="text-xs text-muted-foreground block mb-2">電話番号</label>
            <input
              type="tel"
              value={tempContactPhone}
              onChange={(e) => handlePhoneChange(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground hover:border-primary/50 transition-colors text-sm ${
                validationErrors.contactPhone ? 'border-red-500' : 'border-border'
              }`}
            />
            {validationErrors.contactPhone && (
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-600">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{validationErrors.contactPhone}</span>
              </div>
            )}
          </div>
          
          {/* 改善案 #4: URLのリアルタイムバリデーション */}
          <div>
            <label className="text-xs text-muted-foreground block mb-2">企業URL</label>
            <input
              type="url"
              value={tempCompanyUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border bg-background text-foreground hover:border-primary/50 transition-colors text-sm ${
                validationErrors.companyUrl ? 'border-red-500' : 'border-border'
              }`}
              placeholder="https://example.com"
            />
            {validationErrors.companyUrl && (
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-red-600">
                <AlertCircle className="w-3.5 h-3.5" strokeWidth={2} />
                <span>{validationErrors.companyUrl}</span>
              </div>
            )}
          </div>
          
          <div>
            <label className="text-xs text-muted-foreground block mb-2">所在地</label>
            <input
              type="text"
              value={tempCompanyLocation}
              onChange={(e) => setTempCompanyLocation(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground hover:border-primary/50 transition-colors text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground block mb-2">従業員数</label>
            <input
              type="number"
              value={tempEmployeeCount}
              onChange={(e) => setTempEmployeeCount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground hover:border-primary/50 transition-colors text-sm"
            />
          </div>
          
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={handleSave}
              disabled={hasValidationErrors}
              className={`flex-1 px-4 py-2 rounded-lg transition-colors text-sm ${
                hasValidationErrors
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90'
              }`}
            >
              保存
            </button>
            <button
              onClick={() => {
                setIsEditingBasicInfo(false);
                setValidationErrors({});
              }}
              className="flex-1 px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-secondary/80 transition-colors text-sm"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
