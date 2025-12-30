import React, { useState, useEffect } from 'react';
import { Sparkles, Download, Copy, Clock, FileText, TrendingUp, ArrowLeft, RefreshCw, Share2, CheckCircle2, Save } from 'lucide-react';
import { buildAIOutputsKey, buildLegacyAIOutputsKey } from '../../core/infrastructure/persistence/localStorage/storageKeyBuilders';

interface AIOutputPageProps {
  featureId: string;
  clientId: string;
  clientName: string;
  onBack: () => void;
}

type AIOutputSection = {
  id: string;
  title: string;
  content: string;
};

type AIOutputResult = {
  id: string;
  featureId: string;
  featureName: string;
  clientId: string;
  clientName: string;
  generatedAt: string;
  sections: AIOutputSection[];
  color: string;
};

// 各AI機能の設定
const featureConfig = {
  research: {
    title: '企業リサーチ',
    description: '業界分析、市場規模、競合調査、SNS現状診断',
    color: '#3B82F6',
    gradient: 'from-blue-50 to-indigo-50',
  },
  proposal: {
    title: '提案ドラフト作成',
    description: 'ヒアリング結果から提案書、料金プラン、KPI設定',
    color: '#0C8A5F',
    gradient: 'from-emerald-50 to-teal-50',
  },
  negotiation: {
    title: 'アイデア作成',
    description: 'トークスクリプト、想定Q&A、成功事例マッチング',
    color: '#F59E0B',
    gradient: 'from-amber-50 to-yellow-50',
  },
  report: {
    title: 'レポート作成',
    description: '商談議事録、進捗レポート、フォローアップメール',
    color: '#A855F7',
    gradient: 'from-purple-50 to-fuchsia-50',
  },
  content: {
    title: 'コンテンツ制作支援',
    description: '投稿文案、キャプション、ハッシュタグ、カレンダー',
    color: '#A855F7',
    gradient: 'from-purple-50 to-fuchsia-50',
  },
  optimization: {
    title: 'プロジェクト最適化',
    description: 'タスク優先順位、リソース配分、スケジュール最適化',
    color: '#3B82F6',
    gradient: 'from-blue-50 to-indigo-50',
  },
  quality: {
    title: 'クオリティチェック',
    description: '投稿前レビュー、炎上リスク検知、ブランドトーン確認',
    color: '#EF4444',
    gradient: 'from-red-50 to-rose-50',
  },
  analysis: {
    title: 'パフォーマンス分析',
    description: '投稿分析レポート、改善提案、ベストタイミング提案',
    color: '#0C8A5F',
    gradient: 'from-emerald-50 to-teal-50',
  },
};

export function AIOutputPage({ featureId, clientId, clientName, onBack }: AIOutputPageProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  const config = featureConfig[featureId as keyof typeof featureConfig] || featureConfig.research;

  const handleGenerate = () => {
    setIsGenerating(true);
    setIsSaved(false);
    // Simulate AI generation
    setTimeout(() => {
      setIsGenerating(false);
      setIsGenerated(true);
    }, 3000);
  };

  const handleCopy = (sectionId: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleSaveResult = (result: AIOutputResult) => {
    try {
      // 既存の結果を取得（新キー優先、旧キーをフォールバック）
      const newKey = buildAIOutputsKey(clientId);
      const legacyKey = buildLegacyAIOutputsKey(clientId);
      
      const storedNew = localStorage.getItem(newKey);
      const storedLegacy = localStorage.getItem(legacyKey);
      const stored = storedNew || storedLegacy;
      
      const results: AIOutputResult[] = stored ? JSON.parse(stored) : [];
      
      // 新規結果を追加
      results.unshift(result);
      
      // 保存（最大20件まで、新キーのみに保存）
      localStorage.setItem(newKey, JSON.stringify(results.slice(0, 20)));
      
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save AI output:', error);
    }
  };

  const handleSave = () => {
    if (!isGenerated) return;

    const currentOutput = mockOutput[featureId as keyof typeof mockOutput] || mockOutput.research;
    
    // AI出力結果をLocalStorageに保存
    const result: AIOutputResult = {
      id: `ai-${Date.now()}`,
      featureId,
      featureName: config.title,
      clientId,
      clientName,
      generatedAt: new Date().toISOString(),
      sections: currentOutput.sections,
      color: config.color,
    };

    handleSaveResult(result);
  };

  const handleDownload = () => {
    const currentOutput = mockOutput[featureId as keyof typeof mockOutput] || mockOutput.research;
    const content = currentOutput.sections
      .map(section => `## ${section.title}\n\n${section.content}`)
      .join('\n\n---\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.title}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log('Share report');
  };

  // モックデータ - 実際のAI生成結果に置き換える
  const mockOutput = {
    research: {
      sections: [
        {
          id: 'industry',
          title: '業界分析',
          content: `${clientName}が属する業界は、デジタルトランスフォーメーションの加速により大きな変革期を迎えています。\n\n主要トレンド：\n• AI・機械学習技術の活用拡大\n• ユーザー体験の重要性向上\n• サステナビリティへの関心増加\n\n市場規模は2025年には前年比15%成長が見込まれており、特にモバイル領域での成長が著しい状況です。`,
        },
        {
          id: 'competitors',
          title: '競合分析',
          content: `主要競合企業：\n\n1. 競合A社\n   - 強み: ブランド認知度、技術力\n   - 弱み: 価格設定、カスタマーサポート\n\n2. 競合B社\n   - 強み: 低価格、スピード感\n   - 弱み: 品質のばらつき、ブランド力\n\n3. 競合C社\n   - 強み: ニッチ市場でのポジション\n   - 弱み: スケーラビリティ、認知度`,
        },
        {
          id: 'sns',
          title: 'SNS現状診断',
          content: `SNS活用状況：\n\nInstagram：フォロワー数 2.3万人\n• エンゲージメント率: 3.2%（業界平均2.8%）\n• 投稿頻度: 週3-4回\n• 強み: ビジュアルコンテンツの質の高さ\n• 改善点: ストーリーズの活用不足\n\nTwitter：フォロワー数 8,500人\n• エンゲージメント率: 1.8%（業界平均2.1%）\n• 投稿頻度: 毎日2-3回\n• 強み: タイムリーな情報発信\n• 改善点: ユーザーとの双方向コミュニケーション`,
        },
      ],
    },
    proposal: {
      sections: [
        {
          id: 'overview',
          title: '提案概要',
          content: `${clientName}様向けSNS運用代行サービス\n\n目的：\n• ブランド認知度の向上\n• エンゲージメント率の改善\n• リード獲得数の増加\n\n期間：6ヶ月（2025年7月〜12月）\n予算：月額30万円〜50万円`,
        },
        {
          id: 'plan',
          title: '料金プラン',
          content: `【ベーシックプラン】月額30万円\n• 投稿作成・配信: 週3回\n• プラットフォーム: Instagram, Twitter\n• レポート: 月次\n\n【スタンダードプラン】月額45万円\n• 投稿作成・配信: 毎日\n• プラットフォーム: Instagram, Twitter, Facebook\n• レポート: 月次 + 週次サマリー\n• 広告運用: 月10万円まで\n\n【プレミアムプラン】月額60万円\n• 投稿作成・配信: 毎日複数回\n• プラットフォーム: 全SNS\n• レポート: リアルタイムダッシュボード\n• 広告運用: 月20万円まで\n• 専任ディレクター配置`,
        },
        {
          id: 'kpi',
          title: 'KPI設定',
          content: `6ヶ月後の目標値：\n\nフォロワー数\n• Instagram: 2.3万人 → 4万人（+74%）\n• Twitter: 8,500人 → 1.5万人（+76%）\n\nエンゲージメント率\n• Instagram: 3.2% → 4.5%（+40%）\n• Twitter: 1.8% → 3.0%（+67%）\n\nリード獲得\n• 月間問い合わせ数: 12件 → 30件（+150%）\n• CV率: 2.1% → 3.5%（+67%）`,
        },
      ],
    },
    negotiation: {
      sections: [
        {
          id: 'script',
          title: 'トークスクリプト',
          content: `オープニング：\n「本日はお時間をいただきありがとうございます。${clientName}様のSNS活用についてヒアリングさせていただいた内容を基に、具体的な提案をご用意いたしました。」\n\n課題の確認：\n「現在、Instagram、Twitterを中心に運用されていますが、投稿の頻度やエンゲージメント率に課題を感じていらっしゃるとのことでしたね。」\n\n解決策の提示：\n「弊社では、御社の強みであるビジュアルコンテンツを最大限活かしながら、より戦略的なSNS運用をサポートいたします。」`,
        },
        {
          id: 'qa',
          title: '想定Q&A',
          content: `Q1: 「投稿内容は全て任せられますか？」\nA: はい、可能です。ただし、ブランドトーンを維持するため、初回は詳細なヒアリングを行い、月次でコンテンツカレンダーをご確認いただきます。\n\nQ2: 「効果測定はどのように行いますか？」\nA: 月次レポートで、フォロワー数、エンゲージメント率、リーチ数、CV数などの主要指標をご報告します。また、競合他社との比較分析も含みます。\n\nQ3: 「契約期間の縛りはありますか？」\nA: 最初の6ヶ月は効果測定期間として継続をお願いしておりますが、その後は3ヶ月ごとの自動更新となります。`,
        },
        {
          id: 'cases',
          title: '成功事例マッチング',
          content: `類似業界での成功事例：\n\n【事例1】B社様（アパレル業界）\n期間: 6ヶ月\n成果:\n• Instagram フォロワー: 1.5万人 → 4.2万人（+180%）\n• 月間売上: +35%向上\n• 施策: UGCキャンペーン、インフルエンサー連携\n\n【事例2】C社様（美容・コスメ業界）\n期間: 8ヶ月\n成果:\n• エンゲージメント率: 2.1% → 5.8%（+176%）\n• 新規顧客獲得: 月間50名増加\n• 施策: ストーリーズ活用強化、ライブ配信`,
        },
      ],
    },
    report: {
      sections: [
        {
          id: 'minutes',
          title: '商談議事録',
          content: `日時: 2025年12月26日 14:00-15:30\n場所: オンライン（Zoom）\n参加者:\n• ${clientName}様: 田中様（マーケティング部長）、佐藤様（SNS担当）\n• 弊社: 鈴木（営業）、山田（ディレクター）\n\n議題：\n1. 現状のSNS運用課題のヒアリング\n2. 提案内容のご説明\n3. 料金プラン・KPIの確認\n\n決定事項：\n• スタンダードプランで進める方向で検討\n• 来週中に社内稟議を通す予定\n• 次回：1月10日に最終確認ミーティング\n\nNext Action:\n• 弊社: 詳細見積書の作成（1/8まで）\n• ${clientName}様: 社内承認（1/15まで）`,
        },
        {
          id: 'progress',
          title: '進捗レポート',
          content: `${clientName}様 商談進捗状況\n\nステージ: 提案済み → 社内稟議中\n確度: 75%\n\n経緯：\n• 12/15: 初回アポイント（課題ヒアリング）\n• 12/20: ニーズ確認・競合情報収集\n• 12/26: 提案プレゼンテーション\n\n評価ポイント：\n✓ 予算感が合致\n✓ 担当者の反応が良好\n✓ 決裁者への理解も得られている\n\n懸念事項：\n• 競合A社も並行検討中\n• 1月の予算確定が条件\n\nネクストアクション：\n• 1/8: 詳細見積書送付\n• 1/10: 最終確認ミーティング\n• 1/15: 契約締結予定`,
        },
        {
          id: 'followup',
          title: 'フォローアップメール',
          content: `件名: 【ご提案】${clientName}様 SNS運用代行サービスについて\n\n${clientName}　田中様\n\nお世話になっております。\nPALSSの鈴木でございます。\n\n本日は貴重なお時間をいただき、誠にありがとうございました。\nご提案させていただいたSNS運用代行サービスについて、ご検討のほどよろしくお願いいたします。\n\n【本日の主なポイント】\n• 現状課題: 投稿頻度とエンゲージメント率の向上\n• ご提案: スタンダードプラン（月額45万円）\n• 目標KPI: 6ヶ月でフォロワー数+75%、CV数+150%\n\n添付資料として、以下をお送りいたします：\n1. 提案書PDF\n2. 料金プラン詳細\n3. 成功事例集\n\nご不明点やご質問がございましたら、お気軽にご連絡ください。\n次回、1月10日の最終確認ミーティングを楽しみにしております。\n\n引き続きよろしくお願いいたします。`,
        },
      ],
    },
    content: {
      sections: [
        {
          id: 'posts',
          title: '投稿文案',
          content: `【投稿案1】製品紹介\n\n✨新製品のご紹介✨\n\n${clientName}の新しいサービスが、あなたのビジネスを次のステージへ導きます。\n\n主な特徴：\n🔹 直感的な操作性\n🔹 高速処理\n🔹 24時間サポート\n\n詳しくはプロフィールのリンクから👉\n\n#新製品 #ビジネスツール #効率化\n\n---\n\n【投稿案2】顧客の声\n\n「導入後、業務効率が30%向上しました！」\n\nお客様からの嬉しいお声をいただきました💙\n\n${clientName}は、お客様の成功を第一に考えています。\nまずは無料トライアルから始めませんか？\n\n▶︎ 詳細はこちら（プロフィールリンク）\n\n#お客様の声 #導入事例 #成功事例`,
        },
        {
          id: 'hashtags',
          title: 'ハッシュタグ戦略',
          content: `【ブランドハッシュタグ】\n#${clientName}\n#${clientName}公式\n\n【業界関連】\n#ビジネスツール\n#デジタルトランスフォーメーション\n#DX推進\n#業務効率化\n#生産性向上\n\n【トレンド】\n#働き方改革\n#リモートワーク\n#テレワーク\n#SaaS\n#クラウド\n\n【エンゲージメント向上】\n#今日の一枚\n#仕事術\n#ビジネスハック\n\n推奨: 投稿あたり5-8個のハッシュタグを使用`,
        },
        {
          id: 'calendar',
          title: 'コンテンツカレンダー',
          content: `【1月度 投稿計画】\n\n第1週（1/1-1/7）\n月: 新年の挨拶 + 年始キャンペーン告知\n水: 製品紹介（機能A）\n金: お客様の声\n日: 業界トレンド記事シェア\n\n第2週（1/8-1/14）\n月: 製品紹介（機能B）\n水: 活用Tips\n金: チームメンバー紹介\n日: 週末の豆知識\n\n第3週（1/15-1/21）\n月: 導入事例\n水: よくある質問Q&A\n金: 製品アップデート情報\n日: インフォグラフィック\n\n第4週（1/22-1/31）\n月: ウェビナー告知\n水: 業界ニュース解説\n金: 月次レポート発表\n日: 来月の予告`,
        },
      ],
    },
  };

  const currentOutput = mockOutput[featureId as keyof typeof mockOutput] || mockOutput.research;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#F5F5F0] via-[#F0F5F0] to-[#F8F9F7] absolute inset-0 p-4 sm:p-6 md:p-8 overflow-auto">
      {/* Background Gradient Orbs */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-[#D4E8E0]/30 via-[#C8E6D7]/20 to-[#E0F2E9]/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-[14px] text-[#666666] hover:text-[#1a1a1a] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
            戻る
          </button>
          
          <div className="bg-white/80 backdrop-blur-sm border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ backgroundColor: `${config.color}15` }}
                  >
                    <Sparkles className="w-6 h-6" style={{ color: config.color }} strokeWidth={2} />
                  </div>
                  <div>
                    <h1 className="text-[24px] sm:text-[28px] text-[#1a1a1a] tracking-tight">{config.title}</h1>
                    <p className="text-[13px] sm:text-[14px] text-[#666666]">{clientName}</p>
                  </div>
                </div>
                <p className="text-[13px] text-[#999999]">{config.description}</p>
              </div>
              
              <div className="flex items-center gap-2">
                {!isGenerated ? (
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-[14px] hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={2} />
                        生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" strokeWidth={2} />
                        AI生成開始
                      </>
                    )}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleDownload}
                      className="p-2.5 bg-white/80 border border-[#E5E7EB] rounded-full hover:bg-white transition-colors"
                      title="ダウンロード"
                    >
                      <Download className="w-4 h-4 text-[#666666]" strokeWidth={2} />
                    </button>
                    <button
                      onClick={handleShare}
                      className="p-2.5 bg-white/80 border border-[#E5E7EB] rounded-full hover:bg-white transition-colors"
                      title="共有"
                    >
                      <Share2 className="w-4 h-4 text-[#666666]" strokeWidth={2} />
                    </button>
                    <button
                      onClick={handleSave}
                      className="p-2.5 bg-white/80 border border-[#E5E7EB] rounded-full hover:bg-white transition-colors"
                      title="保存"
                    >
                      {isSaved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" strokeWidth={2} />
                      ) : (
                        <Save className="w-4 h-4 text-[#666666]" strokeWidth={2} />
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {/* Progress Indicator */}
            {isGenerating && (
              <div className="mt-6 bg-[#F8F9FA] rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-5 h-5 text-primary animate-pulse" strokeWidth={2} />
                  <span className="text-[13px] text-[#666666]">AIが分析・生成中です...</span>
                </div>
                <div className="w-full bg-white rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full transition-all duration-[3000ms] ease-out"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            )}
            
            {isGenerated && (
              <div className="mt-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-200">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" strokeWidth={2} />
                  <span className="text-[13px] text-emerald-900">生成が完了しました</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Output Sections */}
        {isGenerated && (
          <div className="space-y-4 sm:space-y-6 pb-8">
            {currentOutput.sections.map((section, index) => (
              <div
                key={section.id}
                className="bg-white/80 backdrop-blur-sm border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow"
                style={{
                  animation: `fadeInUp 0.6s ease-out ${index * 0.1}s backwards`,
                }}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h2 className="text-[18px] sm:text-[20px] text-[#1a1a1a]">{section.title}</h2>
                  <button
                    onClick={() => handleCopy(section.id, section.content)}
                    className="p-2 bg-[#F8F9FA] rounded-xl hover:bg-[#E5E7EB] transition-colors shrink-0"
                    title="コピー"
                  >
                    {copiedSection === section.id ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" strokeWidth={2} />
                    ) : (
                      <Copy className="w-4 h-4 text-[#666666]" strokeWidth={2} />
                    )}
                  </button>
                </div>
                
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-[13px] sm:text-[14px] text-[#333333] leading-relaxed font-sans">
                    {section.content}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isGenerating && !isGenerated && (
          <div className="bg-white/60 backdrop-blur-sm border-2 border-dashed border-[#E5E7EB] rounded-3xl p-12 sm:p-16 text-center">
            <div 
              className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center"
              style={{ backgroundColor: `${config.color}10` }}
            >
              <Sparkles className="w-10 h-10" style={{ color: config.color }} strokeWidth={1.5} />
            </div>
            <h3 className="text-[18px] sm:text-[20px] text-[#1a1a1a] mb-3">AI生成を開始してください</h3>
            <p className="text-[13px] sm:text-[14px] text-[#999999] max-w-md mx-auto">
              右上の「AI生成開始」ボタンをクリックすると、{config.title}が自動生成されます。
            </p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
