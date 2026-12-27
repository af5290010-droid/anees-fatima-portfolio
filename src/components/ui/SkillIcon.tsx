/**
 * Icon mapper translating skill/service iconKey strings into Lucide icons.
 */
import {
  BarChart3,
  Bot,
  Code2,
  Compass,
  Database,
  FileText,
  Globe,
  Layers,
  MessageSquare,
  Palette,
  Server,
  Table2,
  Terminal,
  TrendingUp,
  Zap,
} from 'lucide-react';

export function SkillIcon({
  iconKey,
  className = 'h-5 w-5',
}: {
  iconKey: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'palette':
      return <Palette className={className} aria-hidden="true" />;
    case 'server':
      return <Server className={className} aria-hidden="true" />;
    case 'bot':
      return <Bot className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'bar-chart':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'table':
      return <Table2 className={className} aria-hidden="true" />;
    case 'file-text':
      return <FileText className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'message-square':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'zap':
      return <Zap className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    default:
      return <Code2 className={className} aria-hidden="true" />;
  }
}
