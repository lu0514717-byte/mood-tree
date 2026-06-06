import { useState, useEffect, useRef, useCallback } from 'react'
import { supabase } from '../lib/supabase'

interface Message {
  id: string
  content: string
  created_at: string
  color: string
}

// 更柔和、治愈但清晰可见的颜色
const COLORS = [
  '#D87878', '#78B8D8', '#78C8A8', '#D8B878',
  '#A888D8', '#D888B8', '#78C8D8', '#B8D878'
]

const ADMIN_PASSWORD = 'admin123'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [activeDanmakus, setActiveDanmakus] = useState<(Message & { y: number; speed: number; id: string })[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showWelcomeModal, setShowWelcomeModal] = useState(false)
  const danmakuContainerRef = useRef<HTMLDivElement>(null)
  const usedYPositions = useRef<Set<number>>(new Set())

  // 检查是否显示欢迎弹窗
  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem('mood_tree_welcomed')
    if (!hasSeenWelcome) {
      setShowWelcomeModal(true)
    }
  }, [])

  // 处理进入树洞
  const handleEnterTree = () => {
    localStorage.setItem('mood_tree_welcomed', 'true')
    setShowWelcomeModal(false)
  }

  // 从 Supabase 加载消息并监听实时更新
  useEffect(() => {
    loadMessages()

    // 监听实时更新
    const subscription = supabase
      .channel('messages_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'messages' }, 
        () => {
          loadMessages()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('加载消息失败:', error)
        // 如果 Supabase 没配置，使用本地存储作为 fallback
        const savedMessages = localStorage.getItem('mood_tree_messages')
        if (savedMessages) {
          setMessages(JSON.parse(savedMessages).map((m: any) => ({
            ...m,
            created_at: new Date(m.timestamp).toISOString()
          })))
        }
      } else {
        setMessages(data || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  // 生成随机颜色
  const getRandomColor = () => {
    return COLORS[Math.floor(Math.random() * COLORS.length)]
  }

  // 生成随机Y位置（确保不会飘到输入框区域）
  const getRandomYPosition = () => {
    const lineHeight = 55
    // 弹幕区域底部留出更多空间，避免被输入框挡住
    const containerHeight = window.innerHeight - 250
    const maxLines = Math.floor(containerHeight / lineHeight)
    
    for (let i = 0; i < 100; i++) {
      const line = Math.floor(Math.random() * maxLines)
      const y = 20 + line * lineHeight
      if (!usedYPositions.current.has(y)) {
        usedYPositions.current.add(y)
        setTimeout(() => {
          usedYPositions.current.delete(y)
        }, 5000)
        return y
      }
    }
    return 20 + Math.floor(Math.random() * maxLines) * lineHeight
  }

  // 添加单个弹幕到动画队列
  const addDanmaku = useCallback((message: Message) => {
    const speed = 15 + Math.random() * 10
    const y = getRandomYPosition()
    
    setActiveDanmakus(prev => [
      ...prev,
      { ...message, y, speed, id: `${message.id}-${Date.now()}` }
    ])
  }, [])

  // 添加新消息
  const handleSendMessage = useCallback(async () => {
    if (inputValue.trim() === '') return
    if (inputValue.length > 40) {
      alert('留言不能超过40字哦~')
      return
    }

    const newMessage = {
      content: inputValue.trim(),
      color: getRandomColor(),
    }

    try {
      // 先尝试 Supabase
      const { error, data } = await supabase
        .from('messages')
        .insert([newMessage])
        .select()
        .single()

      if (error) {
        // Supabase 失败时使用本地存储作为 fallback
        const localMessage = {
          id: Date.now().toString(),
          ...newMessage,
          created_at: new Date().toISOString()
        }
        const newMessages = [localMessage, ...messages]
        setMessages(newMessages)
        localStorage.setItem('mood_tree_messages', JSON.stringify(newMessages))
        // 立即显示弹幕
        addDanmaku(localMessage)
      } else if (data) {
        // Supabase 成功时也立即显示弹幕
        addDanmaku(data)
      }
    } catch (e) {
      console.error(e)
    }

    setInputValue('')
  }, [inputValue, messages, addDanmaku])

  // 定期从历史消息中添加弹幕（降低频率，避免弹幕过多）
  useEffect(() => {
    if (messages.length === 0) return

    // 改为6秒添加一条弹幕
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * messages.length)
      addDanmaku(messages[randomIndex])
    }, 6000)

    // 初始只显示1-2条弹幕
    const initialCount = Math.min(messages.length, 2)
    for (let i = 0; i < initialCount; i++) {
      setTimeout(() => {
        addDanmaku(messages[i % messages.length])
      }, i * 1500)
    }

    return () => clearInterval(interval)
  }, [messages, addDanmaku])

  // 清理完成的弹幕
  useEffect(() => {
    const cleanup = setInterval(() => {
      setActiveDanmakus(prev => {
        const now = Date.now()
        return prev.filter(danmaku => {
          // 从 ID 中获取开始时间
          const idParts = danmaku.id.split('-')
          const startTimeStr = idParts[idParts.length - 1]
          const startTime = parseInt(startTimeStr)
          const duration = danmaku.speed * 1000
          // 给弹幕足够的时间完成动画（动画时间 + 5秒缓冲）
          return now - startTime < duration + 5000
        })
      })
    }, 1000)

    return () => clearInterval(cleanup)
  }, [])

  // 管理员密码验证
  const handleAdminLogin = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setIsAdmin(true)
      setShowPasswordModal(false)
      setPasswordInput('')
    } else {
      alert('密码错误！')
    }
  }

  // 删除消息
  const handleDeleteMessage = async (id: string) => {
    if (!confirm('确定要删除这条留言吗？')) return

    try {
      // 尝试从 Supabase 删除
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id)

      if (error) {
        // Supabase 失败时使用本地存储
        const newMessages = messages.filter(m => m.id !== id)
        setMessages(newMessages)
        localStorage.setItem('mood_tree_messages', JSON.stringify(newMessages))
      }

      setActiveDanmakus(prev => prev.filter(d => d.id.split('-')[0] !== id))
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF5F5] via-[#F0F7FF] to-[#F5FFF7] relative overflow-hidden">
      {/* 欢迎弹窗 */}
      {showWelcomeModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-lg">
            <h2 className="text-xl font-medium text-[#8B7355] mb-4 text-center">
              欢迎来到心情树洞
            </h2>
            <p className="text-[#706050] leading-relaxed text-sm mb-6 text-center">
              期末周——大学生的噩梦，学业压力堆积、被ddl疯狂追赶皆是常态，如果你有烦恼、或是有效的纾解方法，都可以投递给树洞，让我们抱团取暖，共同度过期末周吧！
            </p>
            <button
              onClick={handleEnterTree}
              className="w-full px-6 py-3 bg-gradient-to-r from-[#F5C2C2] to-[#C2D5F5] text-white rounded-xl font-medium hover:shadow-md transition-all duration-300"
            >
              进入树洞
            </button>
          </div>
        </div>
      )}

      {/* 管理员按钮 */}
      <button
        onClick={() => isAdmin ? setIsAdmin(false) : setShowPasswordModal(true)}
        className={`fixed top-4 right-4 z-50 px-4 py-2 rounded-full text-sm transition-all duration-300 ${
          isAdmin 
            ? 'bg-[#E89898] text-white hover:bg-[#D88080]' 
            : 'bg-white/40 text-gray-500 hover:bg-white/60'
        }`}
      >
        {isAdmin ? '退出管理' : '管理'}
      </button>

      {/* 标题区域 */}
      <div className="relative z-10 pt-16 pb-8 text-center">
        <h1 className="text-3xl md:text-4xl font-medium text-[#8B7355] mb-3">
          期末周心情树洞
        </h1>
        <p className="text-base text-[#A89888] max-w-xl mx-auto px-4">
          在这里写下你的心情
        </p>
      </div>

      {/* 弹幕区域 - 确保不会被输入框挡住 */}
      <div
        ref={danmakuContainerRef}
        className="absolute inset-0 z-5 overflow-hidden"
        style={{ top: '130px', bottom: '180px' }}
      >
        {activeDanmakus.map((danmaku) => (
          <div
            key={danmaku.id}
            className={`danmaku-item ${isAdmin ? 'admin-mode' : ''} flex items-center gap-2`}
            style={{
              top: `${danmaku.y}px`,
              animationDuration: `${danmaku.speed}s`,
            }}
          >
            <div 
              className="px-4 py-2 rounded-full"
              style={{
                backgroundColor: `${danmaku.color}40`,
                border: `1px solid ${danmaku.color}70`,
              }}
            >
              <span 
                className="text-base font-medium"
                style={{
                  color: danmaku.color,
                  textShadow: '0 1px 3px rgba(255,255,255,0.9), 0 0 1px rgba(0,0,0,0.2)',
                }}
              >
                {danmaku.content}
              </span>
            </div>
            {isAdmin && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleDeleteMessage(danmaku.id.split('-')[0])
                }}
                className="bg-white/80 text-[#D88080] rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-white transition-colors border border-white/50"
              >
                ✕
              </button>
            )}
          </div>
        ))}
      </div>

      {/* 输入区域 */}
      <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/70 backdrop-blur-sm border-t border-white/60">
        <div className="max-w-2xl mx-auto px-4 py-5">
          <div className="flex flex-col md:flex-row gap-3">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="写下你的心情..."
              className="flex-1 px-4 py-3 rounded-xl border border-[#E8DDD5] focus:border-[#D4C4B5] focus:outline-none resize-none h-16 bg-white/80 text-[#706050]"
              maxLength={40}
              onKeyDown={(e) => e.ctrlKey && e.key === 'Enter' && handleSendMessage()}
            />
            <button
              onClick={handleSendMessage}
              disabled={inputValue.trim() === ''}
              className="px-7 py-3 bg-gradient-to-r from-[#F5C2C2] to-[#C2D5F5] text-white rounded-xl font-medium hover:shadow-md transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              发送
            </button>
          </div>
          <div className="text-right text-xs text-[#C0B0A0] mt-2">
            {inputValue.length}/40
          </div>
        </div>
      </div>

      {/* 管理员密码弹窗 */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-2xl p-7 max-w-sm w-full mx-4 shadow-lg">
            <h2 className="text-xl font-medium text-[#8B7355] mb-5 text-center">
              管理员登录
            </h2>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="请输入管理员密码"
              className="w-full px-4 py-3 rounded-xl border border-[#E8DDD5] focus:border-[#D4C4B5] focus:outline-none mb-4 text-[#706050]"
              onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowPasswordModal(false)
                  setPasswordInput('')
                }}
                className="flex-1 px-4 py-2.5 bg-[#F0EBE6] text-[#807060] rounded-xl hover:bg-[#E8E0D8] transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAdminLogin}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-[#F5C2C2] to-[#C2D5F5] text-white rounded-xl hover:shadow-md transition-all"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
