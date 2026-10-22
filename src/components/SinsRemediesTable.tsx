import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { SinPunishment, SinFolder, SinTag } from '../types';
import { 
  Scale, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  Sparkles, 
  Check, 
  X, 
  BookOpen, 
  Copy, 
  CheckCheck,
  Folder,
  FolderPlus,
  FolderOpen,
  Filter,
  Tag,
  Tags,
  FolderEdit,
  SlidersHorizontal,
  ChevronRight,
  Sparkle,
  Settings2,
  Hash,
  Ticket,
  Flame,
  Heart,
  Shield,
  Sun,
  Star,
  Zap,
  Award,
  Feather,
  MessageSquare,
  Key,
  LifeBuoy,
  Crosshair,
  Activity,
  Archive,
  FolderKanban,
  Layers,
  Bookmark,
  Compass,
  ShieldCheck
} from 'lucide-react';

const FOLDER_ICONS: Record<string, React.ElementType> = {
  BookOpen,
  Sparkles,
  Folder,
  Scale,
  FolderOpen,
  Archive,
  FolderKanban,
  Layers,
  Bookmark,
  Compass,
  ShieldCheck
};

const TAG_ICONS: Record<string, React.ElementType> = {
  Tag,
  Hash,
  Ticket,
  Flame,
  Heart,
  Shield,
  Sun,
  Star,
  Zap,
  Award,
  Feather,
  MessageSquare,
  Key,
  LifeBuoy,
  Crosshair,
  Activity,
  Sparkle
};

const COLOR_CLASSES: Record<string, { bg: string; text: string; border: string; activeBg: string; ring: string }> = {
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-300', border: 'border-amber-500/30', activeBg: 'bg-amber-500/20', ring: 'ring-amber-500' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-300', border: 'border-emerald-500/30', activeBg: 'bg-emerald-500/20', ring: 'ring-emerald-500' },
  indigo: { bg: 'bg-indigo-500/10', text: 'text-indigo-300', border: 'border-indigo-500/30', activeBg: 'bg-indigo-500/20', ring: 'ring-indigo-500' },
  rose: { bg: 'bg-rose-500/10', text: 'text-rose-300', border: 'border-rose-500/30', activeBg: 'bg-rose-500/20', ring: 'ring-rose-500' },
  sky: { bg: 'bg-sky-500/10', text: 'text-sky-300', border: 'border-sky-500/30', activeBg: 'bg-sky-500/20', ring: 'ring-sky-500' },
  purple: { bg: 'bg-purple-500/10', text: 'text-purple-300', border: 'border-purple-500/30', activeBg: 'bg-purple-500/20', ring: 'ring-purple-500' },
  teal: { bg: 'bg-teal-500/10', text: 'text-teal-300', border: 'border-teal-500/30', activeBg: 'bg-teal-500/20', ring: 'ring-teal-500' },
  orange: { bg: 'bg-orange-500/10', text: 'text-orange-300', border: 'border-orange-500/30', activeBg: 'bg-orange-500/20', ring: 'ring-orange-500' },
  fuchsia: { bg: 'bg-fuchsia-500/10', text: 'text-fuchsia-300', border: 'border-fuchsia-500/30', activeBg: 'bg-fuchsia-500/20', ring: 'ring-fuchsia-500' },
  cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-300', border: 'border-cyan-500/30', activeBg: 'bg-cyan-500/20', ring: 'ring-cyan-500' }
};

export const SinsRemediesTable: React.FC = () => {
  const { 
    sinsList, 
    sinFolders,
    sinTags,
    addCustomSinPunishment, 
    updateSinPunishment, 
    deleteSinPunishment,
    addSinFolder,
    updateSinFolder,
    deleteSinFolder,
    moveSinToFolder,
    addSinTag,
    updateSinTag,
    deleteSinTag,
    language,
    direction
  } = useApp();

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [filterType, setFilterType] = useState<'all' | 'custom' | 'default'>('all');
  
  // Item Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<SinPunishment | null>(null);
  const [sinInput, setSinInput] = useState('');
  const [punishmentInput, setPunishmentInput] = useState('');
  const [folderInput, setFolderInput] = useState<string>('saadi_table');
  const [tagsInput, setTagsInput] = useState<string[]>([]);
  const [customTagDraft, setCustomTagDraft] = useState('');
  const [sourceNoteInput, setSourceNoteInput] = useState('');

  // Folder Modal State
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [editingFolder, setEditingFolder] = useState<SinFolder | null>(null);
  const [folderNameInput, setFolderNameInput] = useState('');
  const [folderDescInput, setFolderDescInput] = useState('');
  const [folderIconInput, setFolderIconInput] = useState('Folder');
  const [folderColorInput, setFolderColorInput] = useState('emerald');

  // Tag Manager Modal State
  const [showTagModal, setShowTagModal] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');
  const [newTagColorInput, setNewTagColorInput] = useState('amber');
  const [newTagIconInput, setNewTagIconInput] = useState('Tag');

  const [editingTagObj, setEditingTagObj] = useState<SinTag | null>(null);
  const [editTagNewName, setEditTagNewName] = useState('');
  const [editTagColorInput, setEditTagColorInput] = useState('amber');
  const [editTagIconInput, setEditTagIconInput] = useState('Tag');

  // Quick Move Menu State
  const [quickMoveSinId, setQuickMoveSinId] = useState<number | null>(null);

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | string | null>(null);

  // Compute all tag objects combining sinTags state + items in sinsList
  const allTagObjects = useMemo(() => {
    const map = new Map<string, SinTag>();
    (sinTags || []).forEach(t => {
      if (t && t.name) {
        map.set(t.name, t);
      }
    });
    // Add any missing tag names from sinsList
    sinsList.forEach(item => {
      (item.tags || []).forEach(tagName => {
        if (tagName && !map.has(tagName)) {
          map.set(tagName, {
            id: 'tag_' + tagName,
            name: tagName,
            color: 'amber',
            icon: 'Tag'
          });
        }
      });
    });
    return Array.from(map.values());
  }, [sinTags, sinsList]);

  const allAvailableTags = useMemo(() => {
    return allTagObjects.map(t => t.name);
  }, [allTagObjects]);

  const getTagObject = (tagName: string): SinTag => {
    return allTagObjects.find(t => t.name === tagName) || { id: 'tag_' + tagName, name: tagName, color: 'amber', icon: 'Tag' };
  };

  // Filtered List
  const filteredSins = useMemo(() => {
    return sinsList.filter((item) => {
      // 1. Search Query
      const matchesSearch = 
        item.sin.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.punishment.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.sourceNote && item.sourceNote.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.tags && item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
      
      if (!matchesSearch) return false;

      // 2. Filter Type (All / Default / Custom)
      if (filterType === 'custom' && !item.isCustom) return false;
      if (filterType === 'default' && item.isCustom) return false;

      // 3. Folder Filter
      if (selectedFolderId !== 'all') {
        const itemFolder = item.folderId || (item.isCustom ? 'custom_remedies' : 'saadi_table');
        if (itemFolder !== selectedFolderId) return false;
      }

      // 4. Tag Filter
      if (selectedTag !== 'all') {
        const itemTags = item.tags || [];
        if (!itemTags.includes(selectedTag)) return false;
      }

      return true;
    });
  }, [sinsList, searchQuery, filterType, selectedFolderId, selectedTag]);

  const getFolderById = (id?: string) => {
    if (!id) return sinFolders.find(f => f.id === 'saadi_table') || null;
    return sinFolders.find(f => f.id === id) || null;
  };

  const handleStartEdit = (item: SinPunishment) => {
    setEditingItem(item);
    setSinInput(item.sin);
    setPunishmentInput(item.punishment);
    setFolderInput(item.folderId || (item.isCustom ? 'custom_remedies' : 'saadi_table'));
    setTagsInput(item.tags && item.tags.length > 0 ? [...item.tags] : ['تهذيب النفس']);
    setSourceNoteInput(item.sourceNote || '');
    setShowAddForm(true);
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingItem(null);
    setSinInput('');
    setPunishmentInput('');
    setFolderInput('saadi_table');
    setTagsInput([]);
    setCustomTagDraft('');
    setSourceNoteInput('');
  };

  const handleToggleTagInForm = (tag: string) => {
    if (tagsInput.includes(tag)) {
      setTagsInput(tagsInput.filter(t => t !== tag));
    } else {
      setTagsInput([...tagsInput, tag]);
    }
  };

  const handleAddCustomTagDraft = () => {
    const trimmed = customTagDraft.trim();
    if (trimmed) {
      addSinTag(trimmed);
      if (!tagsInput.includes(trimmed)) {
        setTagsInput([...tagsInput, trimmed]);
      }
      setCustomTagDraft('');
      setSuccessToast(language === 'ar' ? `تمت إضافة الوسم «${trimmed}»` : `Tag "${trimmed}" added`);
      setTimeout(() => setSuccessToast(null), 2500);
    }
  };

  const handleSubmitItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sinInput.trim() || !punishmentInput.trim()) return;

    const finalTags = tagsInput.length > 0 ? tagsInput : ['كفارات عامة'];

    // Ensure all tags in item are added to global sinTags list
    finalTags.forEach(t => addSinTag(t));

    if (editingItem) {
      updateSinPunishment(editingItem.id, {
        sin: sinInput.trim(),
        punishment: punishmentInput.trim(),
        folderId: folderInput,
        tags: finalTags,
        sourceNote: sourceNoteInput.trim() || undefined
      });
      setSuccessToast(language === 'ar' ? 'تم تحديث المورد والوسوم بنجاح' : 'Updated successfully');
    } else {
      addCustomSinPunishment({
        sin: sinInput.trim(),
        punishment: punishmentInput.trim(),
        folderId: folderInput,
        tags: finalTags,
        sourceNote: sourceNoteInput.trim() || undefined
      });
      setSuccessToast(language === 'ar' ? 'تمت إضافة الكفارة بنجاح إلى المجلد المحدد' : 'Custom remedy added to folder');
    }

    handleCancelForm();
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Folder Operations
  const handleOpenNewFolderModal = () => {
    setEditingFolder(null);
    setFolderNameInput('');
    setFolderDescInput('');
    setFolderIconInput('Folder');
    setFolderColorInput('emerald');
    setShowFolderModal(true);
  };

  const handleStartEditFolder = (folder: SinFolder) => {
    setEditingFolder(folder);
    setFolderNameInput(folder.name);
    setFolderDescInput(folder.description || '');
    setFolderIconInput(folder.icon || 'Folder');
    setFolderColorInput(folder.color || 'emerald');
    setShowFolderModal(true);
  };

  const handleSubmitFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderNameInput.trim()) return;

    if (editingFolder) {
      updateSinFolder(editingFolder.id, {
        name: folderNameInput.trim(),
        description: folderDescInput.trim() || undefined,
        icon: folderIconInput,
        color: folderColorInput,
      });
      setSuccessToast(language === 'ar' ? 'تم تحديث بيانات المجلد بنجاح' : 'Folder updated');
    } else {
      const newId = addSinFolder({
        name: folderNameInput.trim(),
        description: folderDescInput.trim() || undefined,
        icon: folderIconInput,
        color: folderColorInput,
      });
      setSelectedFolderId(newId);
      setSuccessToast(language === 'ar' ? 'تم إنشاء المجلد الجديد بنجاح' : 'New folder created');
    }

    setShowFolderModal(false);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  const handleDeleteFolder = (folderId: string) => {
    deleteSinFolder(folderId);
    if (selectedFolderId === folderId) {
      setSelectedFolderId('all');
    }
    setShowFolderModal(false);
    setSuccessToast(language === 'ar' ? 'تم حذف المجلد' : 'Folder deleted');
    setTimeout(() => setSuccessToast(null), 3000);
  };

  // Tag Operations
  const handleAddNewTag = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    addSinTag({
      name: trimmed,
      color: newTagColorInput,
      icon: newTagIconInput
    });
    setNewTagInput('');
    setNewTagColorInput('amber');
    setNewTagIconInput('Tag');
    setSuccessToast(language === 'ar' ? `تمت إضافة الوسم «${trimmed}» بنجاح` : `Tag "${trimmed}" added`);
    setTimeout(() => setSuccessToast(null), 2500);
  };

  const handleStartRenameTag = (tagObj: SinTag) => {
    setEditingTagObj(tagObj);
    setEditTagNewName(tagObj.name);
    setEditTagColorInput(tagObj.color || 'amber');
    setEditTagIconInput(tagObj.icon || 'Tag');
  };

  const handleSaveRenameTag = () => {
    if (!editingTagObj) return;
    const trimmed = editTagNewName.trim();
    if (trimmed) {
      updateSinTag(editingTagObj.name, {
        name: trimmed,
        color: editTagColorInput,
        icon: editTagIconInput
      });
      if (selectedTag === editingTagObj.name) {
        setSelectedTag(trimmed);
      }
      setSuccessToast(language === 'ar' ? `تم حفظ التعديلات على الوسم «${trimmed}»` : `Tag "${trimmed}" updated`);
      setTimeout(() => setSuccessToast(null), 2500);
    }
    setEditingTagObj(null);
  };

  const handleDeleteTag = (tagName: string) => {
    deleteSinTag(tagName);
    if (selectedTag === tagName) {
      setSelectedTag('all');
    }
    setSuccessToast(language === 'ar' ? `تم حذف الوسم «${tagName}»` : `Tag "${tagName}" deleted`);
    setTimeout(() => setSuccessToast(null), 2500);
  };

  const handleCopy = (item: SinPunishment) => {
    const folder = getFolderById(item.folderId);
    const folderName = folder ? ` [المجلد: ${folder.name}]` : '';
    const tagsText = item.tags && item.tags.length > 0 ? ` [الوسوم: ${item.tags.join('، ')}]` : '';
    const text = `الذنب أو العثرة: ${item.sin}${folderName}${tagsText}\nعقوبة التدارك والكفارة: ${item.punishment}\n(من جدول تهذيب النفس الأربعيني)`;
    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 font-cairo" dir={direction}>
      {/* Header Banner */}
      <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-[#161B22] via-[#161B22]/90 to-[#0D1117] p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
              <Scale className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-cairo text-lg sm:text-xl font-bold text-white">
                  {language === 'ar' ? 'جدول الذنوب والكفارات (المجلدات والوسوم)' : 'Sins & Remedies Table (Folders & Tags)'}
                </h3>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                  {sinsList.length} مورداً • {sinFolders.length} مجلدات • {allAvailableTags.length} وسماً
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {language === 'ar' 
                  ? 'يمكنك إنشاء مجلدات وتعديلها أو حذفها، وإضافة وتعديل وحذف الوسوم، وتعيين وسوم متعددة لكل كفارة بكل مرونة.'
                  : 'Manage folders and tags flexibly: create, edit, delete folders and multi-topic tags with live updates.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 flex-wrap">
            <button
              onClick={() => setShowTagModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-white/[0.12] bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-bold transition-all shadow-sm"
              title={language === 'ar' ? 'إدارة وتعديل وحذف الوسوم' : 'Manage Tags'}
            >
              <Tags className="h-4 w-4 text-amber-400" />
              <span>{language === 'ar' ? 'إدارة الوسوم' : 'Manage Tags'}</span>
            </button>

            <button
              onClick={handleOpenNewFolderModal}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-bold hover:bg-amber-500/20 transition-all shadow-sm"
            >
              <FolderPlus className="h-4 w-4" />
              <span>{language === 'ar' ? 'مجلد جديد' : 'New Folder'}</span>
            </button>

            <button
              onClick={() => {
                if (showAddForm) {
                  handleCancelForm();
                } else {
                  setEditingItem(null);
                  setSinInput('');
                  setPunishmentInput('');
                  setFolderInput(selectedFolderId !== 'all' ? selectedFolderId : 'saadi_table');
                  setTagsInput(selectedTag !== 'all' ? [selectedTag] : ['كفارات عامة']);
                  setSourceNoteInput('');
                  setShowAddForm(true);
                }
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400 transition-all shadow-lg shadow-amber-950/40"
            >
              <Plus className="h-4 w-4" />
              <span>{showAddForm ? (language === 'ar' ? 'إغلاق' : 'Close') : (language === 'ar' ? 'إضافة كفارة / ذنب' : 'Add Remedy')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Success Notification */}
      {successToast && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <Check className="h-4 w-4" />
          <span>{successToast}</span>
        </div>
      )}

      {/* 1. Folders Section (Clean Containers with Edit/Delete Controls) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <FolderOpen className="h-4 w-4 text-amber-400" />
            <span>{language === 'ar' ? 'المجلدات الرئيسية (Folders):' : 'Folders:'}</span>
          </span>
          <span className="text-[11px] text-slate-500">
            {language === 'ar' ? 'انقر على مجلد للتصفية، أو زر القلم لتعديل وحذف المجلد' : 'Click to filter, or pencil to edit/delete'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* All Folders Tab */}
          <button
            onClick={() => setSelectedFolderId('all')}
            className={`p-3.5 rounded-2xl border text-right transition-all flex items-center justify-between ${
              selectedFolderId === 'all'
                ? 'bg-amber-500/20 border-amber-500/60 ring-2 ring-amber-500/30'
                : 'bg-[#161B22] border-white/[0.08] hover:border-white/[0.2] text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-xl ${selectedFolderId === 'all' ? 'bg-amber-500 text-black' : 'bg-white/5 text-slate-400'}`}>
                <Filter className="h-4 w-4" />
              </div>
              <div>
                <div className="font-bold text-xs text-white">
                  {language === 'ar' ? 'جميع المجلدات' : 'All Folders'}
                </div>
                <div className="text-[10px] text-slate-400">
                  {language === 'ar' ? 'عرض كل الكفارات' : 'Show all'}
                </div>
              </div>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/10 font-mono font-bold text-slate-300">
              {sinsList.length}
            </span>
          </button>

          {/* User & System Folders */}
          {sinFolders.map((folder) => {
            const IconComp = FOLDER_ICONS[folder.icon || 'Folder'] || Folder;
            const colorInfo = COLOR_CLASSES[folder.color || 'amber'] || COLOR_CLASSES.amber;
            const isSelected = selectedFolderId === folder.id;
            
            // Count items in this folder
            const count = sinsList.filter(s => {
              const fId = s.folderId || (s.isCustom ? 'custom_remedies' : 'saadi_table');
              return fId === folder.id;
            }).length;

            return (
              <div
                key={folder.id}
                onClick={() => setSelectedFolderId(folder.id)}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer flex items-center justify-between group relative ${
                  isSelected
                    ? `${colorInfo.activeBg} ${colorInfo.border} ring-2 ${colorInfo.ring}/30`
                    : 'bg-[#161B22] border-white/[0.08] hover:border-white/[0.2] text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2 rounded-xl shrink-0 ${isSelected ? 'bg-white/20' : 'bg-white/5'} ${colorInfo.text}`}>
                    <IconComp className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className={`font-bold text-xs truncate ${isSelected ? 'text-white font-black' : 'text-slate-200'}`}>
                      {folder.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[130px]">
                      {folder.description || (folder.isSystem ? 'مجلد أساسي' : 'مجلد مخصص')}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Edit Folder Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartEditFolder(folder);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors"
                    title={language === 'ar' ? 'تعديل أو حذف المجلد' : 'Edit or delete folder'}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>

                  <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/10 font-mono font-bold text-slate-300">
                    {count}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Topic Tags Bar with Full Tag Management */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#161B22] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between px-1 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Tag className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-bold text-slate-300">
              {language === 'ar' ? 'تصفية حسب الوسوم (Tags):' : 'Filter by Tags:'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTagModal(true)}
              className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 transition-all"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>{language === 'ar' ? 'تعديل وحذف الوسوم' : 'Manage Tags'}</span>
            </button>

            {selectedTag !== 'all' && (
              <button
                onClick={() => setSelectedTag('all')}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
              >
                <span>{language === 'ar' ? 'إلغاء التصفية' : 'Clear filter'}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Tags Horizontal Scrolling Bar with quick Add */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-white/10">
          <button
            onClick={() => setSelectedTag('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedTag === 'all'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'bg-[#0D1117] text-slate-400 border border-white/[0.08] hover:text-white hover:border-white/[0.2]'
            }`}
          >
            <span>{language === 'ar' ? 'جميع الوسوم' : 'All Tags'}</span>
          </button>

          {allTagObjects.map((tagObj) => {
            const isSelected = selectedTag === tagObj.name;
            const tagCount = sinsList.filter(s => (s.tags || []).includes(tagObj.name)).length;
            const TagIconComp = TAG_ICONS[tagObj.icon || 'Tag'] || Tag;
            const colorConfig = COLOR_CLASSES[tagObj.color || 'amber'] || COLOR_CLASSES.amber;
            
            return (
              <button
                key={tagObj.name}
                onClick={() => setSelectedTag(isSelected ? 'all' : tagObj.name)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? `${colorConfig.activeBg} ${colorConfig.text} ${colorConfig.border} ring-1 ${colorConfig.ring}`
                    : `bg-[#0D1117] ${colorConfig.text} border border-white/[0.08] hover:border-white/[0.2]`
                }`}
              >
                <TagIconComp className="h-3 w-3 shrink-0" />
                <span>{tagObj.name}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-white/10 font-mono font-bold opacity-80">
                  {tagCount}
                </span>
              </button>
            );
          })}

          {/* Quick Add Tag Button */}
          <button
            onClick={() => setShowTagModal(true)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap bg-white/5 hover:bg-amber-500/20 text-slate-400 hover:text-amber-300 border border-dashed border-white/[0.15] hover:border-amber-500/40 transition-all flex items-center gap-1"
            title={language === 'ar' ? 'إضافة أو تعديل وسم' : 'Add or edit tags'}
          >
            <Plus className="h-3 w-3" />
            <span>{language === 'ar' ? 'وسم جديد...' : 'New Tag...'}</span>
          </button>
        </div>
      </div>

      {/* Add / Edit Sin Item Modal/Card */}
      {showAddForm && (
        <form onSubmit={handleSubmitItem} className="rounded-3xl border border-amber-500/40 bg-[#161B22] p-6 space-y-4 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <span className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <span>{editingItem ? (language === 'ar' ? 'تعديل الذنب والكفارة والوسوم' : 'Edit Remedy & Tags') : (language === 'ar' ? 'إضافة ذنب وكفارة جديدة' : 'Add New Sin & Remedy')}</span>
            </span>
            <button
              type="button"
              onClick={handleCancelForm}
              className="text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {language === 'ar' ? 'اسم الذنب أو العثرة *' : 'Sin / Slip Name *'}
              </label>
              <input
                type="text"
                required
                value={sinInput}
                onChange={(e) => setSinInput(e.target.value)}
                placeholder="مثال: الغضب، إضاعة الوقت، ترك النوافل..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {language === 'ar' ? 'المجلد الحاوي (Folder) *' : 'Assigned Folder *'}
              </label>
              <select
                value={folderInput}
                onChange={(e) => setFolderInput(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white focus:border-amber-500 focus:outline-none"
              >
                {sinFolders.map(f => (
                  <option key={f.id} value={f.id} className="bg-[#161B22] text-white">
                    📁 {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                {language === 'ar' ? 'ملاحظة مصدرية / سند (اختياري)' : 'Source Note (Optional)'}
              </label>
              <input
                type="text"
                value={sourceNoteInput}
                onChange={(e) => setSourceNoteInput(e.target.value)}
                placeholder="مثال: بحار الأنوار، وصية الشيخ، تجربة شخصية..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Tags Selection & Management inside form */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-300">
                {language === 'ar' ? 'الوسوم الموضوعية (يمكن اختيار أكثر من وسم للكفارة) *' : 'Tags (Select one or more tags) *'}
              </label>
              <button
                type="button"
                onClick={() => setShowTagModal(true)}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
              >
                <Settings2 className="h-3 w-3" />
                <span>{language === 'ar' ? 'إدارة وتعديل الوسوم' : 'Manage tags'}</span>
              </button>
            </div>
            
            {/* Clickable suggested tags */}
            <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-[#0D1117] border border-white/[0.06] max-h-36 overflow-y-auto">
              {allAvailableTags.map(tag => {
                const active = tagsInput.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleToggleTagInForm(tag)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                      active
                        ? 'bg-amber-500 text-black shadow-sm'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Tag Input on the fly */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customTagDraft}
                onChange={(e) => setCustomTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTagDraft();
                  }
                }}
                placeholder={language === 'ar' ? 'أضف وسماً جديداً واضغط إضافة...' : 'Add a new tag...'}
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#0D1117] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomTagDraft}
                className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-colors flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{language === 'ar' ? 'إضافة وسم' : 'Add Tag'}</span>
              </button>
            </div>

            {/* Current Active Tags Preview */}
            {tagsInput.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-[11px] text-slate-400">{language === 'ar' ? 'الوسوم المختارة للكفارة:' : 'Selected tags:'}</span>
                {tagsInput.map(t => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-bold"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleTagInForm(t)}
                      className="hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              {language === 'ar' ? 'عقوبة التدارك والكفارة المقترحة *' : 'Punishment & Remedy *'}
            </label>
            <textarea
              required
              rows={2}
              value={punishmentInput}
              onChange={(e) => setPunishmentInput(e.target.value)}
              placeholder="مثال: 1000 استغفار + قراءة جزء من القرآن + سجدة يونسية 100 مرة + صدقة للفقراء..."
              className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={handleCancelForm}
              className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400 shadow-md shadow-amber-950/30"
            >
              {editingItem ? (language === 'ar' ? 'حفظ التعديل' : 'Save') : (language === 'ar' ? 'إضافة للجدول' : 'Add')}
            </button>
          </div>
        </form>
      )}

      {/* Folder Creation / Edit Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-3xl border border-amber-500/40 bg-[#161B22] p-6 space-y-4 shadow-2xl text-right" dir={direction}>
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <span className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <FolderEdit className="h-4 w-4" />
                <span>{editingFolder ? (language === 'ar' ? 'تعديل بيانات المجلد' : 'Edit Folder') : (language === 'ar' ? 'إنشاء مجلد كفارات جديد' : 'New Folder')}</span>
              </span>
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitFolder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  {language === 'ar' ? 'اسم المجلد *' : 'Folder Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={folderNameInput}
                  onChange={(e) => setFolderNameInput(e.target.value)}
                  placeholder="مثال: كفارات الصوم، تداركات الخلوة، أوراد السحر..."
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  {language === 'ar' ? 'وصف مختصر للمجلد (اختياري)' : 'Description (Optional)'}
                </label>
                <input
                  type="text"
                  value={folderDescInput}
                  onChange={(e) => setFolderDescInput(e.target.value)}
                  placeholder="مثال: الأوراد والعقوبات التداركية الخاصة بالمراقبة اليومية"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Color selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {language === 'ar' ? 'لون تمييز المجلد' : 'Color theme'}
                </label>
                <div className="flex items-center gap-2">
                  {Object.keys(COLOR_CLASSES).map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFolderColorInput(color)}
                      className={`h-7 w-7 rounded-full transition-all ${
                        folderColorInput === color ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: color === 'amber' ? '#f59e0b' :
                                         color === 'emerald' ? '#10b981' :
                                         color === 'indigo' ? '#6366f1' :
                                         color === 'rose' ? '#f43f5e' :
                                         color === 'sky' ? '#0ea5e9' : '#a855f7'
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Icon selector */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {language === 'ar' ? 'رمز الأيقونة' : 'Icon'}
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {Object.keys(FOLDER_ICONS).map(iconName => {
                    const Comp = FOLDER_ICONS[iconName];
                    const isSelected = folderIconInput === iconName;
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setFolderIconInput(iconName)}
                        className={`p-2 rounded-xl flex items-center justify-center border transition-all ${
                          isSelected
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                            : 'bg-[#0D1117] border-white/[0.08] text-slate-400 hover:text-white'
                        }`}
                      >
                        <Comp className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
                {editingFolder ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteFolder(editingFolder.id)}
                    className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-bold bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-xl border border-rose-500/30 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{language === 'ar' ? 'حذف المجلد' : 'Delete'}</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowFolderModal(false)}
                    className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                  >
                    {language === 'ar' ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400 shadow-md"
                  >
                    {editingFolder ? (language === 'ar' ? 'حفظ التعديلات' : 'Save') : (language === 'ar' ? 'إنشاء المجلد' : 'Create')}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tag Management Modal (Add, Rename/Edit with Icons & Colors, Delete Tags) */}
      {showTagModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg rounded-3xl border border-amber-500/40 bg-[#161B22] p-6 space-y-4 shadow-2xl text-right max-h-[85vh] flex flex-col" dir={direction}>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                  <Tags className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">
                    {language === 'ar' ? 'إدارة الوسوم والتصنيفات (Tag Manager)' : 'Manage Topic Tags'}
                  </h4>
                  <span className="text-[11px] text-slate-400">
                    {language === 'ar' ? 'إضافة وسوم جديدة، اختيار رموزها وألوانها، أو تعديلها وحذفها' : 'Add, customize icons & colors, rename or delete tags'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowTagModal(false);
                  setEditingTagObj(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Add New Tag Section */}
            <form onSubmit={handleAddNewTag} className="shrink-0 bg-[#0D1117] p-3 rounded-2xl border border-white/[0.08] space-y-2.5">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newTagInput}
                  onChange={(e) => setNewTagInput(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب اسم وسم جديد...' : 'New tag name...'}
                  className="flex-1 rounded-xl bg-black/30 border border-white/10 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!newTagInput.trim()}
                  className="px-4 py-2 rounded-xl bg-amber-500 disabled:opacity-40 text-black text-xs font-bold hover:bg-amber-400 transition-all flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{language === 'ar' ? 'إضافة' : 'Add'}</span>
                </button>
              </div>

              {/* Tag Colors & Icons pickers for new tag */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-slate-400 font-bold">{language === 'ar' ? 'اللون:' : 'Color:'}</span>
                  {Object.keys(COLOR_CLASSES).map(col => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => setNewTagColorInput(col)}
                      className={`h-5 w-5 rounded-full transition-all ${
                        newTagColorInput === col ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                      }`}
                      style={{
                        backgroundColor: col === 'amber' ? '#f59e0b' :
                                         col === 'emerald' ? '#10b981' :
                                         col === 'indigo' ? '#6366f1' :
                                         col === 'rose' ? '#f43f5e' :
                                         col === 'sky' ? '#0ea5e9' :
                                         col === 'purple' ? '#a855f7' :
                                         col === 'teal' ? '#14b8a6' :
                                         col === 'orange' ? '#f97316' :
                                         col === 'fuchsia' ? '#d946ef' : '#06b6d4'
                      }}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
                  <span className="text-[10px] text-slate-400 font-bold shrink-0">{language === 'ar' ? 'الرمز:' : 'Icon:'}</span>
                  {Object.keys(TAG_ICONS).slice(0, 8).map(icName => {
                    const Ic = TAG_ICONS[icName];
                    return (
                      <button
                        key={icName}
                        type="button"
                        onClick={() => setNewTagIconInput(icName)}
                        className={`p-1 rounded-lg border transition-all ${
                          newTagIconInput === icName
                            ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                            : 'bg-black/30 border-white/5 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Ic className="h-3 w-3" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>

            {/* List of Tags with Live Actions */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/10">
              <span className="text-xs font-bold text-slate-400 block px-1">
                {language === 'ar' ? `قائمة الوسوم الحالية (${allTagObjects.length}):` : `All Tags (${allTagObjects.length}):`}
              </span>

              {allTagObjects.map((tagObj) => {
                const count = sinsList.filter(s => (s.tags || []).includes(tagObj.name)).length;
                const isEditingThis = editingTagObj?.name === tagObj.name;
                const TagIconComponent = TAG_ICONS[tagObj.icon || 'Tag'] || Tag;
                const colConf = COLOR_CLASSES[tagObj.color || 'amber'] || COLOR_CLASSES.amber;

                return (
                  <div
                    key={tagObj.name}
                    className="p-3 rounded-2xl bg-[#0D1117] border border-white/[0.06] hover:border-white/[0.15] transition-all space-y-2"
                  >
                    {isEditingThis ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={editTagNewName}
                            onChange={(e) => setEditTagNewName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRenameTag();
                              if (e.key === 'Escape') setEditingTagObj(null);
                            }}
                            autoFocus
                            placeholder="اسم الوسم..."
                            className="flex-1 rounded-xl border border-amber-500 bg-black/40 px-3 py-1.5 text-xs text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleSaveRenameTag}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 text-xs font-bold flex items-center gap-1"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>{language === 'ar' ? 'حفظ' : 'Save'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingTagObj(null)}
                            className="p-1.5 rounded-xl bg-white/5 text-slate-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Tag Color Picker for editing */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                          <span className="text-[10px] text-slate-400 font-bold">{language === 'ar' ? 'اللون:' : 'Color:'}</span>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {Object.keys(COLOR_CLASSES).map(col => (
                              <button
                                key={col}
                                type="button"
                                onClick={() => setEditTagColorInput(col)}
                                className={`h-5 w-5 rounded-full transition-all ${
                                  editTagColorInput === col ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                                }`}
                                style={{
                                  backgroundColor: col === 'amber' ? '#f59e0b' :
                                                   col === 'emerald' ? '#10b981' :
                                                   col === 'indigo' ? '#6366f1' :
                                                   col === 'rose' ? '#f43f5e' :
                                                   col === 'sky' ? '#0ea5e9' :
                                                   col === 'purple' ? '#a855f7' :
                                                   col === 'teal' ? '#14b8a6' :
                                                   col === 'orange' ? '#f97316' :
                                                   col === 'fuchsia' ? '#d946ef' : '#06b6d4'
                                }}
                              />
                            ))}
                          </div>
                        </div>

                        {/* Tag Icon Picker for editing */}
                        <div className="space-y-1 pt-1 border-t border-white/[0.06]">
                          <span className="text-[10px] text-slate-400 font-bold block">{language === 'ar' ? 'اختر أيقونة الوسم الخاصة:' : 'Tag Icon:'}</span>
                          <div className="grid grid-cols-9 gap-1 max-h-24 overflow-y-auto">
                            {Object.keys(TAG_ICONS).map(icName => {
                              const Ic = TAG_ICONS[icName];
                              const isSel = editTagIconInput === icName;
                              return (
                                <button
                                  key={icName}
                                  type="button"
                                  onClick={() => setEditTagIconInput(icName)}
                                  className={`p-1.5 rounded-lg flex items-center justify-center border transition-all ${
                                    isSel
                                      ? 'bg-amber-500/25 border-amber-500 text-amber-300 ring-1 ring-amber-500'
                                      : 'bg-black/30 border-white/[0.06] text-slate-400 hover:text-white'
                                  }`}
                                >
                                  <Ic className="h-3.5 w-3.5" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`p-1.5 rounded-lg border text-xs ${colConf.bg} ${colConf.text} ${colConf.border}`}>
                            <TagIconComponent className="h-3.5 w-3.5 shrink-0" />
                          </span>
                          <span className="text-xs font-bold text-slate-200 truncate">{tagObj.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-white/10 text-slate-400 font-mono">
                            {count} {language === 'ar' ? 'كفارة' : 'items'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartRenameTag(tagObj)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-white/10 transition-colors"
                            title={language === 'ar' ? 'تعديل اسم أو لون أو أيقونة الوسم' : 'Edit tag'}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTag(tagObj.name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title={language === 'ar' ? 'حذف الوسم' : 'Delete tag'}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end pt-3 border-t border-white/[0.08] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowTagModal(false);
                  setEditingTagObj(null);
                }}
                className="px-5 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400 transition-all shadow-md"
              >
                {language === 'ar' ? 'تم الانتهاء' : 'Done'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#161B22] p-4 rounded-2xl border border-white/[0.08]">
        <div className="relative w-full sm:w-80">
          <Search className="absolute top-3 left-3 rtl:left-auto rtl:right-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'ابحث عن ذنب، كفارة، أو وسم...' : 'Search sin, remedy or tag...'}
            className="w-full rounded-xl border border-white/[0.08] bg-[#0D1117] px-9 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'all'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'الكل' : 'All'} ({filteredSins.length})
          </button>
          <button
            onClick={() => setFilterType('default')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'default'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'الأصلية' : 'Default'} ({filteredSins.filter(s => !s.isCustom).length})
          </button>
          <button
            onClick={() => setFilterType('custom')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              filterType === 'custom'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {language === 'ar' ? 'المخصصة' : 'Custom'} ({filteredSins.filter(s => s.isCustom).length})
          </button>
        </div>
      </div>

      {/* Grid of Sins and Remedies */}
      {filteredSins.length === 0 ? (
        <div className="p-8 rounded-3xl border border-white/[0.08] bg-[#161B22] text-center space-y-3">
          <FolderOpen className="h-10 w-10 text-slate-500 mx-auto" />
          <h4 className="text-sm font-bold text-white">
            {language === 'ar' ? 'لا توجد موارد مطابقة لهذه الفلاتر' : 'No items match current filters'}
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {language === 'ar' ? 'يمكنك إضافة كفارات وتداركات جديدة وتخصيصها لهذا المجلد والوسوم.' : 'You can add custom remedies to this folder and assign tags.'}
          </p>
          <button
            onClick={() => {
              setEditingItem(null);
              setSinInput('');
              setPunishmentInput('');
              setFolderInput(selectedFolderId !== 'all' ? selectedFolderId : 'saadi_table');
              setTagsInput(selectedTag !== 'all' ? [selectedTag] : ['كفارات عامة']);
              setShowAddForm(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold hover:bg-amber-400"
          >
            <Plus className="h-4 w-4" />
            <span>{language === 'ar' ? 'إضافة كفارة الآن' : 'Add Remedy Now'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSins.map((item) => {
            const isCopied = copiedId === item.id;
            const folder = getFolderById(item.folderId);
            const colorInfo = COLOR_CLASSES[folder?.color || 'amber'] || COLOR_CLASSES.amber;
            const itemTags = item.tags && item.tags.length > 0 ? item.tags : ['تهذيب النفس'];

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.08] bg-[#161B22] p-5 space-y-3 hover:border-amber-500/40 transition-all shadow-lg hover:shadow-amber-950/20 flex flex-col justify-between group"
              >
                <div className="space-y-2.5">
                  {/* Top Bar inside card */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300 text-[11px] font-mono font-bold">
                        {item.id}
                      </span>
                      <h4 className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
                        <span>{item.sin}</span>
                        {item.isCustom && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
                            {language === 'ar' ? 'مخصص' : 'Custom'}
                          </span>
                        )}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleCopy(item)}
                        className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-colors"
                        title={language === 'ar' ? 'نسخ النص' : 'Copy'}
                      >
                        {isCopied ? <CheckCheck className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleStartEdit(item)}
                        className="p-1.5 text-slate-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-colors"
                        title={language === 'ar' ? 'تعديل' : 'Edit'}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
                          <button
                            onClick={() => {
                              deleteSinPunishment(item.id);
                              setSuccessToast(language === 'ar' ? 'تم حذف البند بنجاح' : 'Remedy card deleted');
                              setConfirmDeleteId(null);
                              setTimeout(() => setSuccessToast(null), 2500);
                            }}
                            className="text-[10px] font-bold text-rose-300 bg-rose-500/20 border border-rose-500/30 px-2 py-1 rounded-xl hover:bg-rose-500/30 transition-all"
                          >
                            {language === 'ar' ? 'تأكيد' : 'Confirm'}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[10px] font-semibold text-slate-400 bg-white/5 border border-white/10 px-2 py-1 rounded-xl hover:text-white transition-all"
                          >
                            {language === 'ar' ? 'إلغاء' : 'Cancel'}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                          title={language === 'ar' ? 'حذف' : 'Delete'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Folder Container Badge & Quick Move Dropdown */}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Folder Badge */}
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-lg border font-bold ${colorInfo.bg} ${colorInfo.text} ${colorInfo.border}`}>
                        <Folder className="h-3 w-3" />
                        <span>{folder?.name || (language === 'ar' ? 'جدول الشيخ الساعدي' : 'Al-Saadi Schedule')}</span>
                      </span>

                      {item.sourceNote && (
                        <span className="text-[10px] text-slate-400 truncate max-w-[150px]">
                          ({item.sourceNote})
                        </span>
                      )}
                    </div>

                    {/* Quick Move Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setQuickMoveSinId(quickMoveSinId === item.id ? null : item.id)}
                        className="text-[10px] text-slate-400 hover:text-amber-300 flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-white/5 border border-white/[0.06] transition-colors"
                        title="نقل لمجلد آخر"
                      >
                        <span>{language === 'ar' ? 'نقل لمجلد...' : 'Move...'}</span>
                      </button>

                      {quickMoveSinId === item.id && (
                        <div className="absolute top-full left-0 rtl:left-auto rtl:right-0 mt-1 w-48 rounded-xl border border-white/[0.1] bg-[#0D1117] p-1 shadow-2xl z-30 space-y-0.5">
                          <div className="px-2 py-1 text-[10px] font-bold text-slate-400 border-b border-white/[0.06]">
                            {language === 'ar' ? 'اختر مجلداً للنقل:' : 'Select destination folder:'}
                          </div>
                          {sinFolders.map(f => (
                            <button
                              key={f.id}
                              onClick={() => {
                                moveSinToFolder(item.id, f.id);
                                setQuickMoveSinId(null);
                                setSuccessToast(language === 'ar' ? `تم النقل إلى مجلد «${f.name}»` : `Moved to ${f.name}`);
                                setTimeout(() => setSuccessToast(null), 2500);
                              }}
                              className={`w-full text-right px-2 py-1.5 rounded-lg text-[11px] flex items-center justify-between hover:bg-amber-500/20 hover:text-amber-300 transition-colors ${
                                (item.folderId || 'saadi_table') === f.id ? 'text-amber-400 font-bold bg-white/5' : 'text-slate-300'
                              }`}
                            >
                              <span className="truncate">{f.name}</span>
                              {(item.folderId || 'saadi_table') === f.id && <Check className="h-3 w-3" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Multi-Tags Badges (Clickable to Filter) */}
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    {itemTags.map((t) => {
                      const tagObj = getTagObject(t);
                      const TagIconComp = TAG_ICONS[tagObj.icon || 'Tag'] || Tag;
                      const colConf = COLOR_CLASSES[tagObj.color || 'amber'] || COLOR_CLASSES.amber;
                      const isSelected = selectedTag === t;

                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setSelectedTag(isSelected ? 'all' : t)}
                          className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md font-medium transition-all ${
                            isSelected
                              ? 'bg-amber-500 text-black font-bold ring-1 ring-amber-400'
                              : `${colConf.bg} ${colConf.text} border ${colConf.border} hover:bg-white/10`
                          }`}
                          title={language === 'ar' ? `تصفية حسب وسم «${t}»` : `Filter by tag "${t}"`}
                        >
                          <TagIconComp className="h-2.5 w-2.5 opacity-80 shrink-0" />
                          <span>{t}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Remedy Content */}
                  <div className="p-3.5 rounded-xl bg-[#0D1117] border border-white/[0.04] space-y-1">
                    <span className="text-[11px] font-bold text-slate-400 block">
                      {language === 'ar' ? 'عقوبة التدارك والكفارة:' : 'Remedy & Compensation:'}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-200 font-amiri leading-relaxed">
                      «{item.punishment}»
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
