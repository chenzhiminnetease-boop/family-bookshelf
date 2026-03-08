import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Header, BottomNav } from '../components/Header';
import { Loading } from '../components/Loading';
import { toast } from '../components/Toast';
import { useConfirm } from '../components/ConfirmDialog';

interface FamilyMember {
  id: number;
  nickname: string;
  username: string;
  role: 'owner' | 'admin' | 'member';
  joined_at: string;
  avatar?: string;
}

interface Family {
  id: number;
  name: string;
  invite_code: string;
  member_count: number;
  created_at: string;
}

const FamilyManage: React.FC = () => {
  const navigate = useNavigate();
  const { confirm, ConfirmDialogComponent } = useConfirm();
  
  const [family, setFamily] = useState<Family | null>(null);
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [user] = useState(() => {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchFamilyData();
  }, [user, navigate]);

  const fetchFamilyData = async () => {
    try {
      // 模拟数据，实际应该从API获取
      setFamily({
        id: 1,
        name: '我的家庭',
        invite_code: 'BOOK2026',
        member_count: 3,
        created_at: '2026-03-08'
      });
      
      setMembers([
        { id: 1, nickname: '爸爸', username: 'dad', role: 'owner', joined_at: '2026-03-08' },
        { id: 2, nickname: '妈妈', username: 'mom', role: 'admin', joined_at: '2026-03-08' },
        { id: 3, nickname: '小明', username: 'xiaoming', role: 'member', joined_at: '2026-03-09' },
      ]);
    } catch (err) {
      toast.error('获取家庭信息失败');
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = () => {
    if (family?.invite_code) {
      navigator.clipboard.writeText(family.invite_code);
      setCopied(true);
      toast.success('邀请码已复制');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const regenerateCode = async () => {
    const confirmed = await confirm({
      title: '重新生成邀请码',
      message: '旧的邀请码将失效，确定要继续吗？',
      type: 'warning',
    });

    if (confirmed) {
      // 实际调用API重新生成
      toast.success('邀请码已更新');
      fetchFamilyData();
    }
  };

  const removeMember = async (member: FamilyMember) => {
    const confirmed = await confirm({
      title: '移除成员',
      message: `确定要将 ${member.nickname} 从家庭中移除吗？`,
      type: 'danger',
    });

    if (confirmed) {
      try {
        // await axios.delete(`/api/families/${family?.id}/members/${member.id}`);
        setMembers(members.filter(m => m.id !== member.id));
        toast.success('成员已移除');
      } catch (err) {
        toast.error('操作失败');
      }
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'owner': return { text: '创建者', color: 'bg-wood-dark text-white' };
      case 'admin': return { text: '管理员', color: 'bg-wood-medium text-white' };
      default: return { text: '成员', color: 'bg-wood-pale text-ink-secondary' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-paper-texture">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loading size="lg" />
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-texture pb-20 md:pb-0">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {/* 返回按钮 */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-1 text-ink-secondary hover:text-wood-dark transition-colors mb-6 group"
        >
          <svg 
            className="w-5 h-5 transition-transform group-hover:-translate-x-1" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回个人中心
        </button>

        <h1 className="section-title mb-6">家庭管理</h1>

        {/* 家庭信息卡片 */}
        <div className="bg-white rounded-xl shadow-card p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-h3 font-serif text-ink-primary mb-1">{family?.name}</h2>
              <p className="text-small text-ink-muted">创建于 {new Date(family?.created_at || '').toLocaleDateString('zh-CN')}</p>
            </div>
            <div className="px-3 py-1.5 bg-wood-pale/50 rounded-lg text-small text-ink-secondary">
              {family?.member_count} 位成员
            </div>
          </div>

          {/* 邀请码 */}
          <div className="bg-gradient-to-r from-wood-pale/50 to-wood-pale/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-wood-medium" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="font-medium text-ink-primary">家庭邀请码</span>
              </div>
              <button
                onClick={regenerateCode}
                className="text-tiny text-wood-dark hover:underline"
              >
                重新生成
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 bg-white rounded-lg px-4 py-3 font-mono text-h4 text-wood-dark tracking-wider border border-wood-pale">
                {family?.invite_code}
              </div>
              <button
                onClick={copyInviteCode}
                className="btn-primary h-12 px-6"
              >
                {copied ? '已复制' : '复制'}
              </button>
            </div>

            <p className="text-tiny text-ink-muted mt-3">
              将邀请码分享给家人，他们可以通过邀请码加入家庭书架
            </p>
          </div>
        </div>

        {/* 成员列表 */}
        <div className="bg-white rounded-xl shadow-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-h4 text-ink-primary">家庭成员</h2>
            <span className="text-small text-ink-muted">{members.length} 人</span>
          </div>

          <div className="space-y-3">
            {members.map((member) => {
              const role = getRoleLabel(member.role);
              return (
                <div 
                  key={member.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-wood-pale/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-wood-medium text-white flex items-center justify-center text-lg font-medium">
                      {member.nickname[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-ink-primary">{member.nickname}</span>
                        <span className={`px-2 py-0.5 rounded text-tiny ${role.color}`}>
                          {role.text}
                        </span>
                      </div>
                      <span className="text-tiny text-ink-muted">@{member.username}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-tiny text-ink-muted hidden sm:inline">
                      加入于 {new Date(member.joined_at).toLocaleDateString('zh-CN')}
                    </span>
                    
                    {member.role !== 'owner' && (
                      <button
                        onClick={() => removeMember(member)}
                        className="text-tiny text-error hover:bg-error/10 px-3 py-1.5 rounded transition-colors"
                      >
                        移除
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <BottomNav />
      {ConfirmDialogComponent}
    </div>
  );
};

export default FamilyManage;