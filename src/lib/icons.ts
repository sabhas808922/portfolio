import { 
  User, 
  Folder, 
  FileText, 
  Mail, 
  Image as ImageIcon, 
  Terminal, 
  BookOpen, 
  Settings,
  MessageCircle,
  Globe,
  LucideIcon
} from "lucide-react";

export const getIconByName = (name: string): LucideIcon => {
  const icons: Record<string, LucideIcon> = {
    user: User,
    folder: Folder,
    "file-text": FileText,
    mail: Mail,
    image: ImageIcon,
    terminal: Terminal,
    "book-open": BookOpen,
    settings: Settings,
    "message-circle": MessageCircle,
    globe: Globe,
  };

  return icons[name] || Folder;
};

export { MessageCircle, Globe };
