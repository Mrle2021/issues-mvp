
import React, { useState, createContext, useContext } from 'react';
import { HashRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { Layout, Menu, ConfigProvider, Select, Avatar, Space, Typography } from 'antd';
import { 
  FileTextOutlined, 
  DashboardOutlined, 
  UserOutlined,
  SettingOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import zhCN from 'antd/locale/zh_CN';

import IssuesList from './pages/IssuesList';
import IssueDetail from './pages/IssueDetail';
import { UserRole } from './types';
import { ROLE_LABELS } from './constants';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

// Context for simple role simulation
interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
}
const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const useUserRole = () => {
  const context = useContext(RoleContext);
  if (!context) throw new Error('useUserRole must be used within RoleProvider');
  return context;
};

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { role, setRole } = useUserRole();
  const location = useLocation();

  const menuItems = [
    { key: '/dashboard', icon: <DashboardOutlined />, label: '工作台' },
    { key: '/issues', icon: <FileTextOutlined />, label: '问题与整改' },
    { key: '/projects', icon: <SettingOutlined />, label: '项目管理' },
  ];

  return (
    <Layout className="h-screen overflow-hidden">
      <Sider width={200} className="border-r border-gray-200" theme="light">
        <div className="p-4 flex items-center gap-2 border-b border-gray-100">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <span className="text-white font-bold">PM</span>
          </div>
          <span className="font-bold text-lg text-gray-800">工程助手</span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname.startsWith('/issues') ? '/issues' : location.pathname]}
          items={menuItems.map(item => ({
            ...item,
            label: <Link to={item.key}>{item.label}</Link>
          }))}
          className="h-full border-r-0 pt-2"
        />
      </Sider>
      <Layout>
        <Header className="bg-white border-b border-gray-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileTextOutlined className="text-blue-500" />
            <span className="font-medium text-gray-700">问题与整改台账</span>
          </div>
          <Space size="large">
             <div className="flex items-center gap-2">
                <Text type="secondary" size="small">切换角色预览：</Text>
                <Select
                  value={role}
                  onChange={setRole}
                  style={{ width: 220 }}
                  options={[
                    { value: 'PM', label: ROLE_LABELS.PM },
                    { value: 'INSPECTOR', label: ROLE_LABELS.INSPECTOR },
                    { value: 'WORKER', label: ROLE_LABELS.WORKER },
                  ]}
                />
             </div>
             <Avatar icon={<UserOutlined />} className="bg-gray-400" />
          </Space>
        </Header>
        <Content className="overflow-auto p-6 bg-gray-50">
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>('PM');

  return (
    <ConfigProvider locale={zhCN} theme={{ token: { colorPrimary: '#2563eb' } }}>
      <RoleContext.Provider value={{ role, setRole }}>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/issues" replace />} />
            <Route path="/issues" element={<MainLayout><IssuesList /></MainLayout>} />
            <Route path="/issues/:id" element={<MainLayout><IssueDetail /></MainLayout>} />
            <Route path="*" element={<MainLayout><div className="flex flex-col items-center justify-center h-full text-gray-400"><ExclamationCircleOutlined className="text-4xl mb-2" />开发中...</div></MainLayout>} />
          </Routes>
        </HashRouter>
      </RoleContext.Provider>
    </ConfigProvider>
  );
};

export default App;
