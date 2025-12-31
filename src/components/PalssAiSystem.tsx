import { useState, useEffect } from 'react';
import { getClientById } from '../utils/clientData';
import { 
  Sparkles, 
  ArrowLeft, 
  Search,
  FileText,
  Video,
  MessageSquare,
  FileCheck,
  FileSignature,
  Loader2,
  CheckCircle2,
  Building2,
  TrendingUp,
  Users,
  Target,
  BarChart3,
  Copy,
  Check,
  Download
} from 'lucide-react';

interface PalssAiSystemProps {
  clientId?: string;
  stage?: string;
  onBack?: () => void;
}

type AiFeature = 
  | 'companyResearch' 
  | 'proposalPrep' 
  | 'meetingSupport' 
  | 'hearing' 
  | 'proposalGeneration' 
  | 'contractDraft';

export function PalssAiSystem({ clientId, stage, onBack }: PalssAiSystemProps) {
  const [selectedFeature, setSelectedFeature] = useState<AiFeature | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isCopied, setIsCopied] = useState(false);

  const clientData = clientId ? getClientById(clientId) : null;
  if (clientId && !clientData) {
    return (
      <div className="bg-card rounded-2xl border border-border p-8">
        <p className="text-muted-foreground">クライアントが見つかりません</p>
      </div>
    );
  }

  // ステージに応じた初期機能を設定
  useEffect(() => {
    if (stage) {
      const stageFeatureMap: Record<string, AiFeature> = {
        'lead': 'companyResearch',
        'firstAppointmentScheduled': 'proposalPrep',
        'firstAppointment': 'meetingSupport',
        'palssAi': 'hearing',
        'proposal': 'proposalGeneration',
        'contract': 'contractDraft',
      };
      setSelectedFeature(stageFeatureMap[stage] || null);
    }
  }, [stage]);

  // AI機能の定義
  const aiFeatures = [
    {
      id: 'companyResearch' as AiFeature,
      title: '企業リサーチAI',
      description: '企業情報を自動収集・分析',
      icon: Search,
      color: 'from-blue-500 to-blue-600',
      stage: 'リード獲得',
      stageId: 'lead'
    },
    {
      id: 'proposalPrep' as AiFeature,
      title: '提案準備AI',
      description: '初回提案内容とトークスクリプト生成',
      icon: FileText,
      color: 'from-indigo-500 to-indigo-600',
      stage: '初回アポ日確定',
      stageId: 'firstAppointmentScheduled'
    },
    {
      id: 'meetingSupport' as AiFeature,
      title: 'ミーティングサポートAI',
      description: '議事録要約とアクション推奨',
      icon: Video,
      color: 'from-purple-500 to-purple-600',
      stage: '初回アポ',
      stageId: 'firstAppointment'
    },
    {
      id: 'hearing' as AiFeature,
      title: 'ヒアリングAI',
      description: 'クライアントヒアリングと分析',
      icon: MessageSquare,
      color: 'from-pink-500 to-pink-600',
      stage: 'PALSS AI',
      stageId: 'palssAi'
    },
    {
      id: 'proposalGeneration' as AiFeature,
      title: '提案書生成AI',
      description: '統合データから提案書を自動生成',
      icon: FileCheck,
      color: 'from-amber-500 to-amber-600',
      stage: '提案',
      stageId: 'proposal'
    },
    {
      id: 'contractDraft' as AiFeature,
      title: '契約書ドラフトAI',
      description: '契約書とリスク分析を生成',
      icon: FileSignature,
      color: 'from-green-500 to-green-600',
      stage: '契約',
      stageId: 'contract'
    },
  ];

  // AI処理を実行
  const executeAiFeature = async (feature: AiFeature) => {
    setIsProcessing(true);
    setResult(null);

    // 各機能のモック処理（実際はAPIを呼ぶ）
    setTimeout(() => {
      let mockResult = {};

      switch (feature) {
        case 'companyResearch':
          mockResult = generateCompanyResearch();
          break;
        case 'proposalPrep':
          mockResult = generateProposalPrep();
          break;
        case 'meetingSupport':
          mockResult = generateMeetingSupport();
          break;
        case 'hearing':
          mockResult = generateHearingResult();
          break;
        case 'proposalGeneration':
          mockResult = generateProposal();
          break;
        case 'contractDraft':
          mockResult = generateContractDraft();
          break;
      }

      setResult(mockResult);
      setIsProcessing(false);
    }, 2000);
  };

  // モックデータ生成関数
  const generateCompanyResearch = () => ({
    companyName: clientData?.name || '株式会社サンプル',
    industry: clientData?.industry || 'テクノロジー',
    analysis: {
      socialMediaPresence: {
        instagram: { followers: 15000, engagement: 3.2, posts: 245 },
        twitter: { followers: 8500, engagement: 2.8, posts: 890 },
        facebook: { followers: 12000, engagement: 1.9, posts: 320 }
      },
      marketPosition: 'この業界では中堅ポジションにあり、成長性が高い企業です。',
      competitors: ['競合A社', '競合B社', '競合C社'],
      opportunities: [
        'SNSエンゲージメント率が業界平均を下回っており、改善余地が大きい',
        'Instagram投稿頻度が月10回程度と低く、増強の機会あり',
        '動画コンテンツの活用が不足しており、トレンド活用で差別化可能'
      ],
      recommendedTemperature: 'warm',
      estimatedBudget: '月額30-50万円'
    }
  });

  const generateProposalPrep = () => ({
    talkScript: [
      '【オープニング】本日はお時間をいただきありがとうございます。',
      '【課題確認】現在のSNS運用で課題に感じていらっしゃることはありますか？',
      '【解決策提示】弊社のPALSS SYSTEMでは、AIを活用した投稿最適化により...',
      '【事例紹介】同業界のA社様では、導入3ヶ月でエンゲージメント率が2.5倍に...',
      '【クロージング】次のステップとして、詳細なヒアリングをさせていただきたいのですが...'
    ],
    expectedQuestions: [
      { q: '料金はいくらですか？', a: '基本プランは月額30万円からで、貴社の規模に応じてカスタマイズ可能です。' },
      { q: '導入までの期間は？', a: '契約後、約2週間でキックオフが可能です。' },
      { q: '効果はどのくらいで出ますか？', a: '平均して2-3ヶ月で明確な改善が見られます。' }
    ],
    proposalPoints: [
      'AI分析による投稿最適化',
      '月次レポートでのKPI可視化',
      '専属ディレクターによるサポート'
    ],
    nextAction: 'PALSS AIヒアリングURLを送付し、詳細情報を収集'
  });

  const generateMeetingSupport = () => ({
    meetingSummary: 'クライアントは現在のSNS運用に課題を感じており、特にエンゲージメント率の低さとコンテンツ制作の負担が問題。PALSS SYSTEMのAI機能に強い関心を示している。',
    keyPoints: [
      '月間投稿数を増やしたいが、社内リソースが不足',
      'Instagram重視で、特にリール動画の活用を検討中',
      '予算は月額40-50万円を想定',
      '来月からのスタートを希望'
    ],
    clientReactions: {
      positive: ['AI分析機能', '専属ディレクター', '事例実績'],
      concerns: ['導入コスト', '効果が出るまでの期間']
    },
    nextActions: [
      { action: 'PALSS AIヒアリングURLを送付', deadline: '本日中', assignee: '営業担当' },
      { action: '料金プラン詳細を作成', deadline: '3日以内', assignee: 'ディレクション担当' },
      { action: 'フォローアップ電話', deadline: '1週間後', assignee: '営業担当' }
    ],
    temperature: 'hot',
    winProbability: 75
  });

  const generateHearingResult = () => ({
    sections: [
      { title: '会社概要', content: `${clientData?.industry || 'テクノロジー'}業界で革新的なサービスを提供` },
      { title: 'ブランド/提供価値', content: '顧客体験を重視した高品質なサービス提供' },
      { title: '事業課題', content: 'SNS認知度向上とエンゲージメント強化が最優先課題' },
      { title: '主要目標', content: 'フォロワー数50,000人、エンゲージメント率5%以上を6ヶ月で達成' },
      { title: 'ターゲット層', content: '20-40代の都市部在住、ITリテラシーが高い層' },
      { title: 'コンテンツ方向性', content: '教育的かつエンターテイメント性のあるコンテンツ' },
      { title: '現在のアカウント', content: 'Instagram 15,000、Twitter 8,500フォロワー' },
      { title: '競合認識', content: '競合A社、B社を意識。差別化ポイントはAI活用' },
      { title: 'トーン/スタイル', content: 'プロフェッショナルで親しみやすい印象' },
      { title: '使用したくないテーマ', content: '過度なセールス、誇大表現を避ける' },
      { title: '法規制/タブー', content: '業界ガイドラインに準拠したコンテンツ制作' }
    ],
    aiInsights: [
      '目標が明確で、実現可能性が高い',
      'ターゲット層とコンテンツ方向性が一致している',
      '競合分析が適切で、差別化戦略が明確'
    ]
  });

  const generateProposal = () => ({
    title: `${clientData?.name || 'クライアント'}様 SNS運用代行提案書`,
    sections: [
      {
        title: '現状分析',
        content: '企業リサーチとヒアリング結果を統合した分析により、貴社の現状課題を以下のように整理しました。'
      },
      {
        title: '提案内容',
        content: 'PALSS SYSTEMによるAI分析を活用した戦略的SNS運用'
      },
      {
        title: '実施プラン',
        items: [
          '月間投稿数：Instagram 20投稿、Twitter 40投稿',
          'リール動画制作：月4本',
          'ストーリーズ運用：週5回',
          '月次レポート提供'
        ]
      },
      {
        title: '料金プラン',
        price: '月額45万円（税別）',
        breakdown: [
          '基本運用費：30万円',
          'コンテンツ制作費：10万円',
          'レポート・分析費：5万円'
        ]
      },
      {
        title: '期待効果',
        kpis: [
          '3ヶ月後：フォロワー数 +50%',
          '6ヶ月後：エンゲージメント率 5%達成',
          '6ヶ月後：月間リーチ数 +200%'
        ]
      },
      {
        title: '導入スケジュール',
        timeline: [
          '契約締結後 1週間：キックオフMTG',
          '2週間：アカウント分析・戦略策定',
          '3週間：運用開始'
        ]
      }
    ],
    generatedDate: new Date().toLocaleDateString('ja-JP')
  });

  const generateContractDraft = () => ({
    contractType: 'SNS運用代行契約書',
    parties: {
      client: clientData?.name || '株式会社サンプル',
      provider: 'PALSS株式会社'
    },
    terms: [
      {
        title: '契約期間',
        content: '2025年1月1日から2025年12月31日まで（1年間）'
      },
      {
        title: '業務内容',
        items: [
          'Instagram、Twitter等のSNSアカウント運用',
          'コンテンツ企画・制作・投稿',
          '月次レポート作成・報告',
          'コメント対応（営業時間内）'
        ]
      },
      {
        title: '料金',
        content: '月額450,000円（税別）、毎月末締め翌月末払い'
      },
      {
        title: '解約条件',
        content: '3ヶ月前予告による解約可能。初期6ヶ月は解約不可'
      },
      {
        title: '知的財産権',
        content: '制作コンテンツの著作権はクライアント様に帰属'
      }
    ],
    risks: [
      { level: '低', item: '契約期間が標準的（1年）で妥当' },
      { level: '低', item: '解約条件が明確で双方に公平' },
      { level: '中', item: '初期6ヶ月解約不可条項 - 交渉の余地あり' }
    ],
    recommendations: [
      'KPI未達時の対応条項を追加することを推奨',
      '機密保持条項を詳細化することを推奨',
      '損害賠償上限額を明記することを推奨'
    ]
  });

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-br from-background via-background to-secondary/20 p-6">
      <div className="max-w-[1400px] mx-auto space-y-6">
        {/* ヘッダー */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-xl shadow-primary/30">
                <Sparkles className="w-6 h-6 text-white" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-2xl text-foreground">PALSS AI SYSTEM</h1>
                <p className="text-sm text-muted-foreground">営業プロセス全体をAIで最適化</p>
              </div>
            </div>
            {clientData && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground ml-15">
                <Building2 className="w-4 h-4" />
                <span>{clientData.name}</span>
                {stage && (
                  <>
                    <span>•</span>
                    <span>{aiFeatures.find(f => f.stageId === stage)?.stage || stage}</span>
                  </>
                )}
              </div>
            )}
          </div>
          {onBack && (
            <button
              onClick={onBack}
              className="group flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-foreground transition-all duration-300 border-2 border-[#C8E6C9] bg-[#E8F5E9]/80 hover:bg-[#C8E6C9] hover:border-[#0C8A5F] hover:shadow-lg hover:shadow-[#C8E6C9]/50 hover:-translate-y-0.5"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" strokeWidth={2} />
              <span className="font-medium">クライアント詳細に戻る</span>
            </button>
          )}
        </div>

        {/* AI機能選択グリッド */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aiFeatures.map((feature) => {
            const Icon = feature.icon;
            const isSelected = selectedFeature === feature.id;
            
            return (
              <button
                key={feature.id}
                onClick={() => {
                  setSelectedFeature(feature.id);
                  setResult(null);
                }}
                className={`relative p-6 rounded-2xl border-2 transition-all duration-300 text-left group ${
                  isSelected
                    ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/20'
                    : 'border-border/50 bg-card/80 hover:border-primary/30 hover:shadow-lg'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" strokeWidth={2} />
                  </div>
                  <div className={`px-2 py-1 rounded-lg text-xs font-medium ${
                    isSelected ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'
                  }`}>
                    {feature.stage}
                  </div>
                </div>
                <h3 className="text-foreground mb-2 font-medium">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </button>
            );
          })}
        </div>

        {/* AI実行ボタン */}
        {selectedFeature && !result && (
          <div className="flex justify-center">
            <button
              onClick={() => executeAiFeature(selectedFeature)}
              disabled={isProcessing}
              className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary/80 rounded-xl text-primary-foreground hover:shadow-2xl hover:shadow-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" strokeWidth={2} />
                  <span className="font-medium">AI処理中...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 group-hover:scale-110 transition-transform" strokeWidth={2} />
                  <span className="font-medium">AI分析を実行</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* 結果表示 */}
        {result && selectedFeature && (
          <div className="bg-card/80 backdrop-blur-xl rounded-2xl border border-border/50 p-8 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 text-chart-2" strokeWidth={2} />
                <h2 className="text-xl text-foreground">AI分析結果</h2>
              </div>
              <button
                onClick={() => {
                  setResult(null);
                  setSelectedFeature(null);
                }}
                className="px-4 py-2 rounded-lg bg-secondary text-foreground hover:bg-secondary/80 transition-colors text-sm"
              >
                新しい分析
              </button>
            </div>

            {/* 企業リサーチ結果 */}
            {selectedFeature === 'companyResearch' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-foreground mb-3 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    企業概要
                  </h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <div className="text-xs text-muted-foreground mb-1">企業名</div>
                      <div className="text-foreground">{result.companyName}</div>
                    </div>
                    <div className="p-4 rounded-xl bg-secondary/50">
                      <div className="text-xs text-muted-foreground mb-1">業界</div>
                      <div className="text-foreground">{result.industry}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    SNS活動状況
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    {Object.entries(result.analysis.socialMediaPresence).map(([platform, data]: [string, any]) => (
                      <div key={platform} className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/0 border border-border/50">
                        <div className="text-sm text-foreground capitalize mb-3 font-medium">{platform}</div>
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">フォロワー</span>
                            <span className="text-foreground font-medium">{data.followers.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">エンゲージメント</span>
                            <span className="text-foreground font-medium">{data.engagement}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">投稿数</span>
                            <span className="text-foreground font-medium">{data.posts}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3 flex items-center gap-2">
                    <Target className="w-5 h-5 text-primary" />
                    ビジネス機会
                  </h3>
                  <ul className="space-y-2">
                    {result.analysis.opportunities.map((opp: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-amber-600 font-medium">{index + 1}</span>
                        </div>
                        <span className="text-sm text-foreground">{opp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20">
                    <div className="text-xs text-muted-foreground mb-1">推奨温度感</div>
                    <div className="text-lg text-foreground font-medium capitalize">{result.analysis.recommendedTemperature}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20">
                    <div className="text-xs text-muted-foreground mb-1">想定予算</div>
                    <div className="text-lg text-foreground font-medium">{result.analysis.estimatedBudget}</div>
                  </div>
                </div>
              </div>
            )}

            {/* 提案準備結果 */}
            {selectedFeature === 'proposalPrep' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-foreground mb-3">トークスクリプト</h3>
                  <div className="space-y-2">
                    {result.talkScript.map((line: string, index: number) => (
                      <div key={index} className="p-3 rounded-lg bg-secondary/50 text-sm text-foreground">
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3">想定Q&A</h3>
                  <div className="space-y-3">
                    {result.expectedQuestions.map((qa: any, index: number) => (
                      <div key={index} className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/0 border border-border/50">
                        <div className="text-sm text-foreground font-medium mb-2">Q: {qa.q}</div>
                        <div className="text-sm text-muted-foreground">A: {qa.a}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3">提案ポイント</h3>
                  <ul className="space-y-2">
                    {result.proposalPoints.map((point: string, index: number) => (
                      <li key={index} className="flex items-center gap-2 p-3 rounded-lg bg-chart-2/10">
                        <CheckCircle2 className="w-4 h-4 text-chart-2" />
                        <span className="text-sm text-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                  <div className="text-xs text-muted-foreground mb-1">次のアクション</div>
                  <div className="text-sm text-foreground">{result.nextAction}</div>
                </div>
              </div>
            )}

            {/* ミーティングサポート結果 */}
            {selectedFeature === 'meetingSupport' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-foreground mb-3">ミーティングサマリー</h3>
                  <div className="p-4 rounded-xl bg-secondary/50 text-sm text-foreground">
                    {result.meetingSummary}
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3">重要ポイント</h3>
                  <ul className="space-y-2">
                    {result.keyPoints.map((point: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10">
                        <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-blue-600 font-medium">{index + 1}</span>
                        </div>
                        <span className="text-sm text-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-foreground mb-3">ポジティブ反応</h3>
                    <ul className="space-y-2">
                      {result.clientReactions.positive.map((item: string, index: number) => (
                        <li key={index} className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 text-sm text-foreground">
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-foreground mb-3">懸念事項</h3>
                    <ul className="space-y-2">
                      {result.clientReactions.concerns.map((item: string, index: number) => (
                        <li key={index} className="flex items-center gap-2 p-2 rounded-lg bg-amber-500/10 text-sm text-foreground">
                          <MessageSquare className="w-4 h-4 text-amber-600" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3">次のアクション</h3>
                  <div className="space-y-2">
                    {result.nextActions.map((action: any, index: number) => (
                      <div key={index} className="p-3 rounded-lg bg-secondary/50 flex items-center justify-between">
                        <div className="text-sm text-foreground">{action.action}</div>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="text-muted-foreground">{action.deadline}</span>
                          <span className="px-2 py-1 rounded bg-primary/10 text-primary">{action.assignee}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5">
                    <div className="text-xs text-muted-foreground mb-1">更新温度感</div>
                    <div className="text-lg text-foreground font-medium capitalize">{result.temperature}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5">
                    <div className="text-xs text-muted-foreground mb-1">成約確度</div>
                    <div className="text-lg text-foreground font-medium">{result.winProbability}%</div>
                  </div>
                </div>
              </div>
            )}

            {/* ヒアリング結果 */}
            {selectedFeature === 'hearing' && (
              <div className="space-y-4">
                {result.sections.map((section: any, index: number) => (
                  <div key={index} className="p-4 rounded-xl border border-border/50 bg-gradient-to-br from-secondary/30 to-secondary/10">
                    <h3 className="text-sm text-foreground font-medium mb-2">{section.title}</h3>
                    <p className="text-sm text-muted-foreground">{section.content}</p>
                  </div>
                ))}
                <div className="pt-4 border-t border-border">
                  <h3 className="text-foreground mb-3">AIインサイト</h3>
                  <ul className="space-y-2">
                    {result.aiInsights.map((insight: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 p-3 rounded-lg bg-purple-500/10">
                        <Sparkles className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* 提案書生成結果 */}
            {selectedFeature === 'proposalGeneration' && (
              <div className="space-y-6">
                <div className="text-center py-4 border-b border-border">
                  <h2 className="text-2xl text-foreground mb-2">{result.title}</h2>
                  <div className="text-sm text-muted-foreground">生成日: {result.generatedDate}</div>
                </div>

                {result.sections.map((section: any, index: number) => (
                  <div key={index} className="space-y-3">
                    <h3 className="text-foreground font-medium">{section.title}</h3>
                    
                    {section.content && (
                      <p className="text-sm text-muted-foreground">{section.content}</p>
                    )}
                    
                    {section.items && (
                      <ul className="space-y-2">
                        {section.items.map((item: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                            <span className="text-primary mt-1">•</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.price && (
                      <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                        <div className="text-2xl text-foreground font-semibold mb-2">{section.price}</div>
                        <div className="space-y-1">
                          {section.breakdown.map((item: string, i: number) => (
                            <div key={i} className="text-sm text-muted-foreground">{item}</div>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.kpis && (
                      <div className="grid grid-cols-3 gap-3">
                        {section.kpis.map((kpi: string, i: number) => (
                          <div key={i} className="p-3 rounded-lg bg-chart-2/10 text-sm text-foreground text-center">
                            {kpi}
                          </div>
                        ))}
                      </div>
                    )}

                    {section.timeline && (
                      <div className="space-y-2">
                        {section.timeline.map((item: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50 text-sm text-foreground">
                            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">
                              {i + 1}
                            </div>
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                <div className="flex gap-3 pt-4 border-t border-border">
                  <button className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors">
                    <Download className="w-4 h-4" />
                    <span>PDFダウンロード</span>
                  </button>
                  <button 
                    onClick={() => handleCopy(JSON.stringify(result, null, 2))}
                    className="flex items-center gap-2 px-6 py-3 bg-secondary text-foreground rounded-xl hover:bg-secondary/80 transition-colors"
                  >
                    {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{isCopied ? 'コピー完了' : 'コピー'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* 契約書ドラフト結果 */}
            {selectedFeature === 'contractDraft' && (
              <div className="space-y-6">
                <div className="text-center py-4 border-b border-border">
                  <h2 className="text-xl text-foreground mb-2">{result.contractType}</h2>
                  <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
                    <span>{result.parties.provider}</span>
                    <span>⇄</span>
                    <span>{result.parties.client}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  {result.terms.map((term: any, index: number) => (
                    <div key={index} className="p-4 rounded-xl border border-border/50 bg-secondary/30">
                      <h3 className="text-foreground font-medium mb-2">第{index + 1}条 {term.title}</h3>
                      {term.content && (
                        <p className="text-sm text-muted-foreground">{term.content}</p>
                      )}
                      {term.items && (
                        <ul className="space-y-1 mt-2">
                          {term.items.map((item: string, i: number) => (
                            <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span>({i + 1})</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>

                <div>
                  <h3 className="text-foreground mb-3">リスク分析</h3>
                  <div className="space-y-2">
                    {result.risks.map((risk: any, index: number) => (
                      <div key={index} className={`p-3 rounded-lg border flex items-start gap-3 ${
                        risk.level === '低' 
                          ? 'bg-green-500/10 border-green-500/20' 
                          : risk.level === '中'
                          ? 'bg-amber-500/10 border-amber-500/20'
                          : 'bg-red-500/10 border-red-500/20'
                      }`}>
                        <div className={`px-2 py-0.5 rounded text-xs font-medium ${
                          risk.level === '低'
                            ? 'bg-green-500/20 text-green-700'
                            : risk.level === '中'
                            ? 'bg-amber-500/20 text-amber-700'
                            : 'bg-red-500/20 text-red-700'
                        }`}>
                          {risk.level}
                        </div>
                        <span className="text-sm text-foreground">{risk.item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-foreground mb-3">推奨事項</h3>
                  <ul className="space-y-2">
                    {result.recommendations.map((rec: string, index: number) => (
                      <li key={index} className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10">
                        <BarChart3 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                        <span className="text-sm text-foreground">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3 pt-4 border-t border-border">
                  <button className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors">
                    <Download className="w-4 h-4" />
                    <span>契約書ダウンロード</span>
                  </button>
                  <button className="flex items-center gap-2 px-6 py-3 bg-secondary text-foreground rounded-xl hover:bg-secondary/80 transition-colors">
                    <FileText className="w-4 h-4" />
                    <span>編集</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
