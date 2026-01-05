import { useState, useEffect } from 'react';

// Layout components
import { Header } from './components/Header_Complete';
import { TwoLayerSidebar } from './components/sidebar/TwoLayerSidebar';
import { QAPanel } from './components/dev/QAPanel';

// Utils and initialization
import { initializeOnce } from './utils/seedInitializer';
import { LandingPage } from './components/LandingPage';
import { getCurrentAuthUser, initializeAuthListener, onAuthStateChange, signOut } from './utils/auth';
import { getCurrentUser } from './utils/mockDatabase';
import { clearProfileFromAppState, isOnboardingRequired, resolveMemberContext, syncProfileToAppState, syncTeamMembersFromSupabase, type UserProfile } from './utils/userProfile';
import { getDataMode, getSupabaseClient } from './utils/supabase';
import { traceWiring } from './modules/debug/wiringTrace';
import { startAutoPull, stopAutoPull } from './utils/autoPull';
import { getAutoPullState } from './utils/autoPullState';
import { toast } from './components/ui/Toast';

// Board components
import { ControlBoardSidebar } from './components/control-board/ControlBoardSidebar';

// Sales Board Components
import { SalesBoard } from './components/SalesBoard';
import { MyClients } from './components/direction-board/MyClients';
import { InboxAlerts } from './components/InboxAlerts';
import { Tasks } from './components/Tasks';
import { KPIReports } from './components/KPIReports';
import { Pipeline } from './components/Pipeline';
import { Reports } from './components/Reports';
import { Clients } from './components/Clients';
import { TelemarketingList } from './components/TelemarketingList';
import { ClientDetailPage } from './components/ClientDetailPage';

// Direction Board Components
import { DirectionDashboard } from './components/direction-board/DirectionDashboard';
import { DirectionTasks } from './components/direction-board/DirectionTasks';
import { DirectionApprovals } from './components/direction-board/DirectionApprovals';
import { DirectionClientDetail } from './components/direction-board/DirectionClientDetail';

// Editor Board Components
import { EditorBoardSidebar } from './components/editor-board/EditorBoardSidebar';
import { EditorDashboardView } from './components/editor-board/EditorDashboardView';
import { EditorMyProjects } from './components/editor-board/EditorMyProjects';
import { EditorAssetLibrary } from './components/editor-board/EditorAssetLibrary';
import { EditorWorkspace } from './components/editor-board/EditorWorkspace';
import { EditorReviewQueue } from './components/editor-board/EditorReviewQueue';
import { EditorVersions } from './components/editor-board/EditorVersions';
import { EditorTemplates } from './components/editor-board/EditorTemplates';

// Creator Board Components
import { CreatorBoardSidebar } from './components/creator-board/CreatorBoardSidebar';
import { CreatorDashboardView } from './components/creator-board/CreatorDashboardView';
import { CreatorMyProjects } from './components/creator-board/CreatorMyProjects';
import { ShootCalendar } from './components/creator/ShootCalendar';
import { CreatorUploadAssets } from './components/creator-board/CreatorUploadAssets';
import { CreatorAssetLibrary } from './components/creator-board/CreatorAssetLibrary';

// Control Board Components
import { ExecutiveDashboard } from './components/control-board/ExecutiveDashboard';
import { SupportDashboard } from './components/SupportDashboard';
import { FinancialOverview } from './components/control-board/FinancialOverview';
import { ProjectPortfolio } from './components/control-board/ProjectPortfolio';
import { TeamPerformance } from './components/control-board/TeamPerformance';
import { TeamInvite } from './components/control-board/TeamInvite';
import { ClientIntelligence } from './components/control-board/ClientIntelligence';
import { ApprovalCenter } from './components/control-board/ApprovalCenter';
import { RiskManagement } from './components/control-board/RiskManagement';
import { ReportsAnalytics } from './components/control-board/ReportsAnalytics';

// Client Board Components
import { ClientBoardSidebar } from './components/client-board/ClientBoardSidebar';
import { ClientDashboardView } from './components/client-board/ClientDashboardView';
import { ClientDashboard } from './components/ClientDashboard';
import { ClientCalendarView } from './components/client-board/ClientCalendarView';
import { ClientApprovalsView } from './components/client-board/ClientApprovalsView';
import { ClientReportsView } from './components/client-board/ClientReportsView';
import { ClientMessagesView } from './components/client-board/ClientMessagesView';
import { ClientDocumentsView } from './components/client-board/ClientDocumentsView';
import { ClientSettingsView } from './components/client-board/ClientSettingsView';
import { ClientRegistration } from './components/ClientRegistration';

// Shared Components
import { PALSSAIHome } from './components/PALSSAIHome';
import { PALSSAI } from './components/PALSSAI';
import { AIResearch } from './components/AIResearch';
import { AIOutputPage } from './components/ai-output/AIOutputPage';
import { ScheduleBoard } from './components/ScheduleBoard';
import { SNSNews } from './components/SNSNews';
import { Chat } from './components/Chat';
import { Settings } from './components/Settings';
import { PALSSChat } from './components/PALSSChat';
import { ToastContainer } from './components/ui/Toast';
import { PalssAiSystem } from './components/PalssAiSystem';
import { PALSSChatClientPage } from './components/PALSSChatClientPage';
import { OnboardingPage } from './components/OnboardingPage';
import { ProfilePage } from './components/ProfilePage';
import { resetAppState } from './utils/appState';
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { ensureCacheVersion } from './utils/cacheVersion';

// PALSS SYSTEM - Main Application Component
export default function App() {
  const dataMode = getDataMode();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isClientRegistered, setIsClientRegistered] = useState(false);
  const [currentBoard, setCurrentBoard] = useState('sales');
  const [currentView, setCurrentView] = useState('home');
  const [isMinimized, setIsMinimized] = useState(false);
  const [memberStatus, setMemberStatus] = useState<'idle' | 'loading' | 'ready' | 'missing' | 'error'>('idle');
  const [memberIssues, setMemberIssues] = useState<string[]>([]);
  const [currentMemberProfile, setCurrentMemberProfile] = useState<UserProfile | null>(null);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [isAuthCallbackHandling, setIsAuthCallbackHandling] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authUid, setAuthUid] = useState<string | null>(null);
  
  // ✅ Step 2: clientId State統一 - 6種類のstateを1つに集約
  // 削除: selectedAIClientId, selectedDirectionClientId, selectedSalesClientId, aiSystemClientId, aiOutputClientId
  // 統一: selectedClientId のみを使用
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  
  const [clientFromScope, setClientFromScope] = useState<'mine' | 'team'>('mine');
  const [aiSystemStage, setAiSystemStage] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark' | 'feminine' | 'palss'>('palss');
  const [activeSettingsSection, setActiveSettingsSection] = useState('appearance');
  const [scheduleDate, setScheduleDate] = useState<Date>(new Date(2025, 11, 15)); // Dec 15, 2025
  const [scheduleViewType, setScheduleViewType] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isMaximized, setIsMaximized] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(344);
  const [showZoomIndicator, setShowZoomIndicator] = useState(false);
  const [userRole, setUserRole] = useState<'sales' | 'direction' | 'editor' | 'creator' | 'support' | 'client'>('sales');
  
  // エラーハンドリング（グローバル）
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      const authUser = getCurrentAuthUser();
      const autoPullState = getAutoPullState();
      console.error('[GLOBAL_ERROR]', {
        message: event.error?.message || event.message,
        stack: event.error?.stack,
        path: window.location.pathname,
        board: currentBoard,
        view: currentView,
        dataMode,
        userId: authUser?.id,
        lastPulledAt: autoPullState.tables.clients.lastPulledAt,
      });
      traceWiring('global.error', {
        message: event.error?.message || event.message,
        path: window.location.pathname,
        board: currentBoard,
        view: currentView,
        dataMode,
        userId: authUser?.id,
      });
    };
    
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const authUser = getCurrentAuthUser();
      const autoPullState = getAutoPullState();
      console.error('[GLOBAL_REJECTION]', {
        reason: event.reason,
        path: window.location.pathname,
        board: currentBoard,
        view: currentView,
        dataMode,
        userId: authUser?.id,
        lastPulledAt: autoPullState.tables.clients.lastPulledAt,
      });
      traceWiring('global.rejection', {
        reason: event.reason,
        path: window.location.pathname,
        board: currentBoard,
        view: currentView,
        dataMode,
        userId: authUser?.id,
      });
    };
    
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [currentBoard, currentView, dataMode]);

  // LocalStorage cache versioning
  useEffect(() => {
    ensureCacheVersion();
  }, []);
  
  // デバッグ用: 初期化の確認
  useEffect(() => {
    console.log('App component mounted');
    try {
      if (dataMode === 'mock') {
        const currentUser = getCurrentUser();
        console.log('Current user:', currentUser);
      }
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  }, [dataMode]);
  
  // AI Output Page states
  const [aiOutputFeatureId, setAiOutputFeatureId] = useState<string | null>(null);
  const [aiOutputClientName, setAiOutputClientName] = useState<string>('');
  
  const isDev = import.meta.env.DEV;

  // DEV: QAパネル表示状態
  const [showQAPanel, setShowQAPanel] = useState(false);
  
  const applyUserRole = (role: typeof userRole) => {
    setUserRole(role);
    setIsClientRegistered(false);

    switch (role) {
      case 'sales':
        setCurrentBoard('sales');
        setCurrentView('home');
        break;
      case 'direction':
        setCurrentBoard('direction');
        setCurrentView('direction-dashboard');
        break;
      case 'editor':
        setCurrentBoard('editor');
        setCurrentView('editor-home');
        break;
      case 'creator':
        setCurrentBoard('creator');
        setCurrentView('creator-home');
        break;
      case 'support':
        setCurrentBoard('support');
        setCurrentView('management-home');
        break;
      case 'client':
        setCurrentBoard('client');
        setCurrentView('client-home');
        setIsClientRegistered(true);
        break;
    }
  };

  // ページロード時にLocalStorageからログイン状態を復元（Mockのみ）
  useEffect(() => {
    if (dataMode !== 'mock') {
      return;
    }

    const currentUser = getCurrentUser();
    if (currentUser) {
      setIsLoggedIn(true);
      applyUserRole(currentUser.role);
    }
  }, [dataMode]); // 初回マウント時のみ実行
  
  // 初回起動時にSeedデータを初期化（Comment/Contract, Mockのみ）
  useEffect(() => {
    if (dataMode === 'mock') {
      initializeOnce();
    }
  }, [dataMode]);
  
  // Initialize Auth listener (Supabase mode)
  useEffect(() => {
    if (dataMode !== 'supabase') {
      return;
    }

    initializeAuthListener();

    const unsubscribe = onAuthStateChange(async (authState) => {
      if (authState.loading) {
        setMemberStatus('loading');
        setAuthChecked(false);
        return;
      }

      setAuthChecked(true);

      if (authState.isAuthenticated && authState.user) {
        setIsLoggedIn(true);
        setMemberStatus('loading');
        setAuthUid(authState.user.id);

        const resolved = await resolveMemberContext(authState.user.id);
        if (resolved.status === 'ready' && resolved.profile) {
          syncProfileToAppState(resolved.profile);
          applyUserRole(resolved.profile.role);
          setCurrentMemberProfile(resolved.profile);
          setMemberIssues([]);
          setMemberStatus('ready');
          syncTeamMembersFromSupabase(resolved.profile.orgId);
          startAutoPull();
          return;
        }

        if (resolved.status !== 'ready') {
          console.warn('[AUTH] member profile unresolved for user', authState.user.id, resolved);
        }
        clearProfileFromAppState();
        setCurrentMemberProfile(null);
        stopAutoPull();
        setMemberIssues(resolved.issues || (resolved.error ? [resolved.error] : []));
        setMemberStatus(resolved.status);
        return;
      }

      clearProfileFromAppState();
      setIsLoggedIn(false);
      setIsClientRegistered(false);
      setCurrentMemberProfile(null);
      setAuthUid(null);
      setMemberStatus('idle');
      setMemberIssues([]);
      stopAutoPull();
    });

    return () => {
      unsubscribe();
      stopAutoPull();
    };
  }, [dataMode]);

  // Apply theme class to document root
  useEffect(() => {
    // Remove all theme classes first
    document.documentElement.classList.remove('dark', 'feminine', 'palss');
    document.body.classList.remove('feminine-bg');
    
    // Add the appropriate theme class
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (theme === 'feminine') {
      document.documentElement.classList.add('feminine');
      document.body.classList.add('feminine-bg');
    } else if (theme === 'palss') {
      document.documentElement.classList.add('palss');
    }
    // 'light' is the default, no class needed
  }, [theme]);

  // Zoom control with Ctrl + Scroll
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        
        setZoomLevel((prevZoom) => {
          const delta = e.deltaY > 0 ? -0.1 : 0.1;
          const newZoom = prevZoom + delta;
          // Limit zoom between 0.5x and 2x
          return Math.min(Math.max(newZoom, 0.5), 2);
        });
        setShowZoomIndicator(true);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  // Auto-hide zoom indicator after 2 seconds
  useEffect(() => {
    if (showZoomIndicator) {
      const timer = setTimeout(() => {
        setShowZoomIndicator(false);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [showZoomIndicator, zoomLevel]);

  // ESC key to exit maximize mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMaximized) {
        setIsMaximized(false);
      }
      
      // DEV: Ctrl+Shift+D でQAパネルを表示/非表示（Mockのみ）
      if (isDev && dataMode === 'mock' && e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        setShowQAPanel(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMaximized, dataMode]);

  // AI SYSTEMへの遷移イベントリスナー
  useEffect(() => {
    const handleNavigateToAiSystem = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { clientId, stage } = customEvent.detail;
      setSelectedClientId(clientId); // ✅ Step 2: aiSystemClientId → selectedClientId
      setAiSystemStage(stage);
      setCurrentView('ai-system');
    };

    window.addEventListener('navigate-to-ai-system', handleNavigateToAiSystem as EventListener);
    return () => {
      window.removeEventListener('navigate-to-ai-system', handleNavigateToAiSystem as EventListener);
    };
  }, []);

  // Show landing page if not logged in
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const normalizedPath = currentPath.replace(/\/+$/, '');
  const onboardingRequired = !!(
    dataMode === 'supabase' &&
    authChecked &&
    authUid &&
    currentMemberProfile &&
    (currentMemberProfile.id === authUid || currentMemberProfile.authUid === authUid) &&
    isOnboardingRequired(currentMemberProfile)
  );

  useEffect(() => {
    if (dataMode !== 'supabase') {
      return;
    }

    if (normalizedPath === '/hearing') {
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      return;
    }

    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');

    if (!code && !accessToken && !refreshToken) {
      return;
    }

    let cancelled = false;
    setIsAuthCallbackHandling(true);

    const handleCallback = async () => {
      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        } else {
          const { error } = await supabase.auth.getSessionFromUrl({ storeSession: true });
          if (error) throw error;
        }

        if (cancelled) return;
        window.history.replaceState({}, '', '/');
        setCurrentPath('/');
      } catch (error) {
        console.error('[AUTH] Callback exchange failed:', error);
        toast.error('認証処理に失敗しました。ログインからやり直してください。');
        window.history.replaceState({}, '', '/');
        setCurrentPath('/');
      } finally {
        if (!cancelled) {
          setIsAuthCallbackHandling(false);
        }
      }
    };

    handleCallback();

    return () => {
      cancelled = true;
    };
  }, [dataMode, normalizedPath]);

  useEffect(() => {
    // Gate: auth confirmed + matching profile only.
    if (!onboardingRequired) {
      return;
    }
    if (normalizedPath !== '/onboarding') {
      window.history.replaceState({}, '', '/onboarding');
      setCurrentPath('/onboarding');
    }
  }, [onboardingRequired, normalizedPath]);

  useEffect(() => {
    if (dataMode !== 'supabase') {
      return;
    }

    if (!authChecked || authUid) {
      return;
    }

    if (normalizedPath === '/onboarding') {
      window.history.replaceState({}, '', '/login');
      setCurrentPath('/login');
    }
  }, [dataMode, authChecked, authUid, normalizedPath]);

  if (normalizedPath === '/hearing') {
    return <PALSSChatClientPage />;
  }

  if (isAuthCallbackHandling) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-card rounded-2xl border border-border p-8 max-w-lg w-full text-center">
          <p className="text-muted-foreground">認証を確認しています。しばらくお待ちください。</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LandingPage 
      onLogin={(selectedRole?: string) => {
        if (dataMode === 'supabase') {
          return;
        }

        setIsLoggedIn(true);
        if (selectedRole) {
          applyUserRole(selectedRole as typeof userRole);
        }
      }}
      theme={theme} 
    />;
  }

  if (dataMode === 'supabase' && onboardingRequired && currentMemberProfile) {
    return (
      <OnboardingPage
        onCompleted={(profile) => {
          setCurrentMemberProfile(profile);
          syncTeamMembersFromSupabase(profile.orgId);
          window.history.replaceState({}, '', '/');
          setCurrentPath('/');
        }}
      />
    );
  }

  if (normalizedPath === '/profile' && currentMemberProfile) {
    return (
      <ProfilePage
        profile={currentMemberProfile}
        onUpdated={(profile) => {
          setCurrentMemberProfile(profile);
          syncTeamMembersFromSupabase(profile.orgId);
        }}
        onBack={() => {
          window.history.pushState({}, '', '/');
          setCurrentPath('/');
        }}
      />
    );
  }

  // Show client registration if logged in but not registered (for client users)
  if (dataMode === 'supabase' && isLoggedIn && memberStatus !== 'ready') {
    const message = memberStatus === 'loading'
      ? 'メンバー情報を確認中です。しばらくお待ちください。'
      : 'メンバー情報が見つかりません。membersテーブルを確認してください。';
    // NOTE: rpc_ensure_member_profile が整備されたらここで自動修復を試す余地あり。
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-card rounded-2xl border border-border p-8 max-w-lg w-full">
          <p className="text-muted-foreground">{message}</p>
          {memberIssues.length > 0 && (
            <div className="mt-4 text-sm text-muted-foreground">
              {memberIssues.join(' / ')}
            </div>
          )}
          <div className="mt-6 space-y-2">
            <button
              onClick={() => window.location.reload()}
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm text-foreground hover:bg-accent"
            >
              再読み込み
            </button>
            <p className="text-xs text-muted-foreground">
              解消しない場合は管理者にご連絡ください。
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (isLoggedIn && !isClientRegistered && currentBoard === 'client') {
    return (
      <ClientRegistration 
        onComplete={() => {
          setIsClientRegistered(true);
          setCurrentBoard('client');
          setCurrentView('client-home');
        }}
        onBackToLanding={() => {
          setIsLoggedIn(false);
          setIsClientRegistered(false);
          setCurrentBoard('sales');
        }}
        theme={theme} 
      />
    );
  }

  const renderView = () => {
    // Direction Board
    if (currentBoard === 'direction') {
      switch (currentView) {
        case 'direction-dashboard':
        case 'direction-home':
          return <DirectionDashboard 
            onNavigate={setCurrentView}
          />;
        case 'my-clients':
          return <MyClients 
            onClientSelect={(clientId) => {
              setSelectedClientId(clientId);
              setCurrentView('direction-client-detail');
            }}
          />;
        case 'tasks':
          return <DirectionTasks />;
        case 'direction-approvals':
          return <DirectionApprovals />;
        case 'direction-client-detail':
          return <DirectionClientDetail 
            clientId={selectedClientId || undefined}
            onBack={() => setCurrentView('my-clients')}
            onNavigate={setCurrentView}
          />;
        case 'palss-ai':
          return <PALSSAIHome 
            onNavigate={(page, clientId) => {
              setSelectedClientId(clientId);
              setCurrentView(page);
            }} 
            theme={theme}
          />;
        case 'ai-research':
          return selectedClientId ? (
            <AIResearch 
              clientId={selectedClientId}
              onBack={() => setCurrentView('palss-ai')}
            />
          ) : (
            <PALSSAIHome 
              onNavigate={(page, clientId) => {
                setSelectedClientId(clientId);
                setCurrentView(page);
              }} 
              theme={theme}
            />
          );
        case 'ai-proposal':
        case 'ai-ideas':
        case 'ai-document':
          return (
            <div className="bg-card rounded-2xl border border-border p-8">
              <p className="text-muted-foreground">このAI機能は準備中です</p>
              <button 
                onClick={() => setCurrentView('palss-ai')}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                戻る
              </button>
            </div>
          );
        case 'schedule':
          return <ScheduleBoard 
            selectedDate={scheduleDate}
            onDateChange={setScheduleDate}
            viewType={scheduleViewType}
            onViewTypeChange={setScheduleViewType}
          />;
        case 'sns-news':
          return <SNSNews />;
        case 'chat':
          return <Chat />;
        case 'settings':
          const directionSection = currentView.startsWith('settings-') 
            ? currentView.replace('settings-', '') 
            : 'appearance';
          return (
            <Settings 
              isDarkMode={theme === 'dark'}
              onDarkModeToggle={(enabled) => setTheme(enabled ? 'dark' : 'light')}
              theme={theme}
              onThemeChange={setTheme}
              activeSection={directionSection}
            />
          );
        default:
          return <DirectionDashboard onNavigate={setCurrentView} />;
      }
    }

    // Editor Board
    if (currentBoard === 'editor') {
      switch (currentView) {
        case 'editor-dashboard':
          return <EditorDashboardView />;
        case 'editor-projects':
          return <EditorMyProjects />;
        case 'editor-library':
          return <EditorAssetLibrary />;
        case 'editor-workspace':
          return <EditorWorkspace />;
        case 'editor-review':
          return <EditorReviewQueue />;
        case 'editor-versions':
          return <EditorVersions />;
        case 'editor-messages':
          return <Chat />; // Reuse Chat component
        case 'editor-templates':
          return <EditorTemplates />;
        case 'editor-settings':
          return <Settings 
            isDarkMode={theme === 'dark'}
            onDarkModeToggle={(enabled) => setTheme(enabled ? 'dark' : 'light')}
            theme={theme}
            onThemeChange={setTheme}
            activeSection="appearance"
          />;
        case 'editor-home':
        default:
          return <EditorDashboardView />;
      }
    }

    // Creator Board
    if (currentBoard === 'creator') {
      switch (currentView) {
        case 'creator-dashboard':
          return <CreatorDashboardView />;
        case 'creator-projects':
          return <CreatorMyProjects />;
        case 'creator-calendar':
          return <ShootCalendar />;
        case 'creator-upload':
          return <CreatorUploadAssets />;
        case 'creator-library':
          return <CreatorAssetLibrary />;
        case 'creator-messages':
          return <Chat />; // Reuse Chat component
        case 'creator-settings':
          return <Settings 
            isDarkMode={theme === 'dark'}
            onDarkModeToggle={(enabled) => setTheme(enabled ? 'dark' : 'light')}
            theme={theme}
            onThemeChange={setTheme}
            activeSection="appearance"
          />;
        case 'creator-home':
        default:
          return <CreatorDashboardView />;
      }
    }

    // Management Board (Support) - Control Board
    if (currentBoard === 'support') {
      switch (currentView) {
        case 'control-dashboard':
          return <ExecutiveDashboard />;
        case 'management-home':
          return <SupportDashboard onNavigate={setCurrentView} />;
        case 'control-financial':
          return <FinancialOverview />;
        case 'control-projects':
          return <ProjectPortfolio />;
        case 'control-team':
          return <TeamPerformance />;
        case 'control-invite':
          return <TeamInvite />;
        case 'control-clients':
          return <ClientIntelligence />;
        case 'control-approvals':
          return <ApprovalCenter />;
        case 'control-risk':
          return <RiskManagement />;
        case 'control-reports':
          return <ReportsAnalytics />;
        case 'control-ai':
        case 'palss-ai':
          return <PALSSAIHome 
            onNavigate={(page, clientId) => {
              setSelectedClientId(clientId);
              setCurrentView(page);
            }} 
            theme={theme}
          />;
        case 'ai-research':
          return selectedClientId ? (
            <AIResearch 
              clientId={selectedClientId}
              onBack={() => setCurrentView('palss-ai')}
            />
          ) : (
            <PALSSAIHome 
              onNavigate={(page, clientId) => {
                setSelectedClientId(clientId);
                setCurrentView(page);
              }} 
              theme={theme}
            />
          );
        case 'ai-proposal':
        case 'ai-ideas':
        case 'ai-document':
          return (
            <div className="bg-card rounded-2xl border border-border p-8">
              <p className="text-muted-foreground">このAI機能は準備中です</p>
              <button 
                onClick={() => setCurrentView('palss-ai')}
                className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                戻る
              </button>
            </div>
          );
        case 'control-news':
        case 'sns-news':
          return <SNSNews />;
        case 'control-messages':
        case 'chat':
          return <Chat />;
        case 'control-settings':
        case 'settings':
          return <Settings 
            isDarkMode={theme === 'dark'}
            onDarkModeToggle={(enabled) => setTheme(enabled ? 'dark' : 'light')}
            theme={theme}
            onThemeChange={setTheme}
            activeSection="appearance"
          />;
        default:
          return <ExecutiveDashboard />;
      }
    }

    // Client Board
    if (currentBoard === 'client') {
      switch (currentView) {
        case 'client-dashboard':
          return <ClientDashboardView />;
        case 'client-calendar':
          return <ClientCalendarView />;
        case 'client-approvals':
          return <ClientApprovalsView />;
        case 'client-reports':
          return <ClientReportsView />;
        case 'client-messages':
          return <ClientMessagesView />;
        case 'client-documents':
          return <ClientDocumentsView />;
        case 'client-settings':
          return <ClientSettingsView />;
        case 'client-home':
        default:
          return <ClientDashboard onNavigate={setCurrentView} />;
      }
    }

    // Sales Board (default)
    switch (currentView) {
      case 'palss-chat':
        return <PALSSChat />;
      case 'home':
        return <SalesBoard onNavigate={setCurrentView} />;
      case 'my-clients':
        return <MyClients 
          onClientSelect={(clientId) => {
            setSelectedClientId(clientId);
            setCurrentView('sales-client-detail');
          }}
        />;
      case 'sales-client-detail':
        return <DirectionClientDetail 
          clientId={selectedClientId || undefined}
          onBack={() => setCurrentView('my-clients')}
          onNavigate={setCurrentView}
        />;
      case 'inbox-alerts':
        return <InboxAlerts />;
      case 'tasks':
        return <Tasks />;
      case 'kpi-reports':
        return <KPIReports />;
      case 'pipeline':
        return <Pipeline />;
      case 'reports-weekly':
        return <Reports />;
      case 'clients-all':
        return <Clients onClientSelect={(clientId, fromScope) => {
          setSelectedClientId(clientId);
          if (fromScope) setClientFromScope(fromScope);
          setCurrentView('client-detail');
        }} />;
      case 'palss-ai':
        return <PALSSAI 
          boardType={userRole} 
          onNavigateToOutput={(featureId, clientId, clientName) => {
            setAiOutputFeatureId(featureId);
            setSelectedClientId(clientId); // ✅ Step 2: aiOutputClientId → selectedClientId
            setAiOutputClientName(clientName);
            setCurrentView('ai-output');
          }}
        />;
      case 'ai-output':
        return aiOutputFeatureId && selectedClientId ? ( // ✅ Step 2: aiOutputClientId → selectedClientId
          <AIOutputPage
            featureId={aiOutputFeatureId}
            clientId={selectedClientId} // ✅ Step 2: aiOutputClientId → selectedClientId
            clientName={aiOutputClientName}
            onBack={() => setCurrentView('palss-ai')}
          />
        ) : (
          <PALSSAI 
            boardType={userRole}
            onNavigateToOutput={(featureId, clientId, clientName) => {
              setAiOutputFeatureId(featureId);
              setSelectedClientId(clientId); // ✅ Step 2: aiOutputClientId → selectedClientId
              setAiOutputClientName(clientName);
              setCurrentView('ai-output');
            }}
          />
        );
      case 'ai-system':
        return <PalssAiSystem 
          clientId={selectedClientId || undefined} // ✅ Step 2: aiSystemClientId → selectedClientId
          stage={aiSystemStage || undefined}
          onBack={() => setCurrentView('client-detail')}
        />;
      case 'sns-news':
        return <SNSNews />;
      case 'chat':
        return <Chat />;
      case 'telemarketing-list':
        return <TelemarketingList />;
      case 'schedule':
        return <ScheduleBoard 
          selectedDate={scheduleDate}
          onDateChange={setScheduleDate}
          viewType={scheduleViewType}
          onViewTypeChange={setScheduleViewType}
        />;
      case 'client-detail':
        return selectedClientId ? (
          <ClientDetailPage 
            clientId={selectedClientId}
            fromScope={clientFromScope}
            onGenerateAIUrl={() => {
              console.log('Generate AI URL for client:', selectedClientId);
              // TODO: Implement AI URL generation
            }}
            onBack={() => setCurrentView('clients-all')}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
            <p className="text-[#7B8794]">クライアントが選択されていません</p>
          </div>
        );
      case 'settings':
      case 'settings-profile':
      case 'settings-notifications':
      case 'settings-privacy':
      case 'settings-members':
      case 'settings-permissions':
      case 'settings-appearance':
      case 'settings-integrations':
      case 'settings-help':
        // Extract section from view name (e.g., 'settings-appearance' -> 'appearance')
        const section = currentView.startsWith('settings-') 
          ? currentView.replace('settings-', '') 
          : 'appearance';
        return (
          <Settings 
            isDarkMode={theme === 'dark'}
            onDarkModeToggle={(enabled) => setTheme(enabled ? 'dark' : 'light')}
            theme={theme}
            onThemeChange={setTheme}
            activeSection={section}
          />
        );
      default:
        return <SalesBoard />;
    }
  };

  const renderSidebar = () => {
    // Control Board (Support) uses simple sidebar
    if (currentBoard === 'support') {
      return (
        <ControlBoardSidebar
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      );
    }
    
    // Client Board uses simple sidebar
    if (currentBoard === 'client') {
      return (
        <ClientBoardSidebar
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      );
    }
    
    // Creator Board uses simple sidebar
    if (currentBoard === 'creator') {
      return (
        <CreatorBoardSidebar
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      );
    }
    
    // Editor Board uses simple sidebar
    if (currentBoard === 'editor') {
      return (
        <EditorBoardSidebar
          currentView={currentView}
          onViewChange={setCurrentView}
        />
      );
    }
    
    // Other boards use TwoLayerSidebar
    return (
      <TwoLayerSidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        currentBoard={currentBoard}
        onBoardChange={handleBoardChange}
        onMinimizedChange={setIsMinimized}
        selectedClientId={selectedClientId}
        onClientSelect={(clientId) => {
          setSelectedClientId(clientId);
          setCurrentView('client-detail');
        }}
        scheduleDate={scheduleDate}
        onScheduleDateChange={setScheduleDate}
        onMaximizeToggle={() => setIsMaximized(!isMaximized)}
        sidebarWidth={sidebarWidth}
        onSidebarWidthChange={setSidebarWidth}
      />
    );
  };

  // Calculate sidebar width:
  // - Client/Creator/Editor Board: Simple sidebar (280px)
  // - Other boards: TwoLayerSidebar
  //   - Minimized: Icon Rail + Compact Drawer (64px + 48px = 112px)
  //   - Expanded: Icon Rail + Context Drawer (64px + 280px = 344px)
  const getSidebarWidth = () => {
    if (currentBoard === 'client' || currentBoard === 'creator' || currentBoard === 'editor') {
      return 280; // Simple sidebar for Client/Creator/Editor Board
    }
    if (isMinimized) {
      return 112; // Icon Rail + Compact Drawer (64px + 48px)
    }
    return sidebarWidth; // Use dynamic sidebar width
  };

  const handleBoardChange = (board: string) => {
    // If switching to Client Board and not registered yet, show registration
    if (board === 'client' && !isClientRegistered) {
      setCurrentBoard(board);
      return;
    }

    setCurrentBoard(board);
    // Reset to appropriate home view when switching boards
    switch (board) {
      case 'sales':
        setCurrentView('home');
        break;
      case 'direction':
        setCurrentView('direction-dashboard');
        break;
      case 'editor':
        setCurrentView('editor-home');
        break;
      case 'creator':
        setCurrentView('creator-home');
        break;
      case 'support':
        setCurrentView('management-home');
        break;
      case 'client':
        setCurrentView('client-home');
        break;
      case 'palss-chat':
        setCurrentView('palss-chat');
        break;
      default:
        setCurrentView('home');
    }
  };

  const handleLogout = async () => {
    traceWiring('logout.start', { mode: dataMode, board: currentBoard, view: currentView });

    if (dataMode === 'supabase') {
      const result = await signOut();
      if (!result.success) {
        console.error('[logout] Supabase signOut failed:', result.error);
      }
    }

    clearProfileFromAppState();
    resetAppState();
    setIsLoggedIn(false);
    setIsClientRegistered(false);
    setSelectedClientId(null);
    setCurrentBoard('sales');
    setCurrentView('home');
    setUserRole('sales');
    setMemberStatus('idle');
    setMemberIssues([]);
    setCurrentMemberProfile(null);
    window.history.replaceState({}, '', '/');
    setCurrentPath('/');
    traceWiring('logout.done', { mode: dataMode });
  };

  return (
    <div className="min-h-screen bg-background">
      {!isMaximized && (
        <Header 
          currentBoard={currentBoard} 
          onBoardChange={handleBoardChange} 
          theme={theme}
          userRole={userRole}
          memberDisplayName={dataMode === 'supabase' ? (currentMemberProfile?.displayName || undefined) : undefined}
          memberEmail={dataMode === 'supabase' ? (currentMemberProfile?.email || undefined) : undefined}
          onSettingsClick={() => setCurrentView('settings-appearance')}
          onProfileClick={() => {
            window.history.pushState({}, '', '/profile');
            setCurrentPath('/profile');
          }}
          onLogout={handleLogout}
        />
      )}
      {/* Only show sidebar if NOT on PALSS CHAT board and NOT maximized */}
      {currentBoard !== 'palss-chat' && !isMaximized && renderSidebar()}
      
      {/* Main Content Area - Adjust margin based on whether sidebar is shown */}
      <main 
        className="transition-all duration-300 origin-top-left"
        style={{
          marginTop: isMaximized ? '0px' : '4rem',
          padding: isMaximized ? '0px' : '2rem',
          marginLeft: (currentBoard === 'palss-chat' || isMaximized) ? '0px' : `${getSidebarWidth()}px`,
          transform: `scale(${zoomLevel})`,
          transformOrigin: 'top left',
          width: (currentBoard === 'palss-chat' || isMaximized)
            ? `calc(100% / ${zoomLevel})` 
            : `calc((100% - ${getSidebarWidth()}px) / ${zoomLevel})`,
          height: `calc(100% / ${zoomLevel})`
        }}
      >
        <div className={isMaximized ? '' : 'max-w-[1440px] mx-auto'}>
          <PageErrorBoundary name={currentView} board={currentBoard}>
            {renderView()}
          </PageErrorBoundary>
        </div>
      </main>

      {/* Zoom Indicator */}
      {showZoomIndicator && (
        <div className="fixed bottom-6 right-6 bg-card/95 backdrop-blur-md border border-border rounded-xl px-4 py-3 shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-muted-foreground">ズーム</span>
            </div>
            <span className="text-sm text-foreground font-semibold tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>
          </div>
          <div className="mt-2 text-[10px] text-muted-foreground/70">
            Ctrl + スクロールで調整
          </div>
        </div>
      )}
      <ToastContainer />
      {/* DEV: QAパネル */}
      {isDev && dataMode === 'mock' && showQAPanel && (
        <QAPanel 
          isOpen={showQAPanel} 
          onClose={() => setShowQAPanel(false)}
          currentBoard={currentBoard}
          currentView={currentView}
          onNavigate={(board, view) => {
            setCurrentBoard(board);
            setCurrentView(view);
          }}
        />
      )}
    </div>
  );
}
