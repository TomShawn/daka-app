import { User } from '../types';

// 模拟用户数据库
const MOCK_USERS: Record<string, { password: string; role: 'user' | 'admin'; name: string }> = {
  'admin': {
    password: 'admin123',
    role: 'admin',
    name: '管理员'
  },
  'user': {
    password: '123456',
    role: 'user',
    name: '普通员工'
  }
};

export const login = async (username: string, password: string): Promise<User> => {
  // 模拟网络延迟
  await new Promise(resolve => setTimeout(resolve, 500));

  const user = MOCK_USERS[username];
  
  if (user && user.password === password) {
    return {
      username,
      role: user.role,
      name: user.name
    };
  }

  throw new Error('用户名或密码错误');
};

export const getCurrentUser = (): User | null => {
  const stored = sessionStorage.getItem('snapcheck_user');
  return stored ? JSON.parse(stored) : null;
};

export const saveUserSession = (user: User) => {
  sessionStorage.setItem('snapcheck_user', JSON.stringify(user));
};

export const logout = () => {
  sessionStorage.removeItem('snapcheck_user');
};
