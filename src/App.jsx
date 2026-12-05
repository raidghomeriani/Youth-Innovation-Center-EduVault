import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Globe, LogIn, Sparkles, UserPlus, LayoutDashboard, Package, ArrowLeftRight,
  ClipboardList, FolderKanban, Users, LogOut, Camera, ArrowUpRight, CalendarPlus,
  CheckCircle2, UserCheck, CalendarClock, Activity, PieChart, Database, Search,
  DoorClosed, MapPin, Pencil, Trash2, Printer, X, Upload, Aperture,
  Image as ImageIcon, Clock, AlertTriangle, CornerDownLeft, CheckSquare, Copy,
  RefreshCw, Plus, Tags, CheckCircle, PackageOpen, PackagePlus
} from 'lucide-react';
import { supabase } from './supabaseClient.js';

const SUPABASE_TABLE = 'eduvault_records';
const LOCAL_FALLBACK_KEY = 'yic_eduvault_react_v1';

const SUPABASE_SETUP_SQL = `create table if not exists public.eduvault_records (
  id uuid primary key default gen_random_uuid(),
  collection text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_eduvault_collection
  on public.eduvault_records (collection);

alter table public.eduvault_records enable row level security;

drop policy if exists "Allow public access for EduVault" on public.eduvault_records;

create policy "Allow public access for EduVault"
  on public.eduvault_records
  for all
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete
  on public.eduvault_records
  to anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.eduvault_records;
exception
  when duplicate_object then null;
end $$;`;

const I18N = {
  en: {
    appName: 'Youth Innovation Center EduVault',
    shortBrandTitle: 'Youth Innovation Center',
    appSubtitle: 'Educational Center Equipment & Session Manager',
    switchLangText: 'العربية',
    teacherLogin: 'Teacher Login',
    createAccount: 'Create Teacher Account',
    connectingDb: 'Connecting to Supabase...',
    connectedDb: 'Supabase Connected',
    setupNeeded: 'Supabase Table Setup Needed',
    viewSql: 'View SQL',
    emailAddress: 'Email Address',
    emailPlaceholder: 'teacher@yic.org',
    password: 'Password',
    createPasswordPlaceholder: 'Create a password',
    signIn: 'Sign In',
    orQuickAccess: 'or quick access',
    demoAdminLogin: 'Demo Admin Login',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Dr. Sarah Chen',
    department: 'Specialty / Dept',
    deptPlaceholder: 'e.g. Robotics',
    role: 'Role',
    roleTeacher: 'Teacher',
    roleAdmin: 'Admin',
    createAndEnter: 'Create Account & Enter',
    signOut: 'Sign Out',
    navDashboard: 'Dashboard',
    navInventory: 'Inventory & Closets',
    navCheckouts: 'Who Has What',
    navSessions: 'Session Prep Lists',
    navOrganization: 'Closets & Categories',
    navTeachers: 'Teachers',
    mobHome: 'Home',
    mobStock: 'Stock',
    mobOut: 'Out',
    mobPrep: 'Prep',
    mobSetup: 'Setup',
    mobStaff: 'Staff',
    dashboardTitle: 'Dashboard Overview',
    dashboardSubtitle: "Real-time status of Youth Innovation Center's equipment and sessions.",
    addMaterialCamera: 'Add Material with Camera',
    checkOutItem: 'Check Out Item',
    planSessionList: 'Plan Session List',
    statTotalMaterials: 'Total Materials',
    statAvailableUnits: 'Available Units',
    statCheckedOut: 'Checked Out',
    statUpcomingSessions: 'Upcoming Sessions',
    totalUnitsLabel: 'total units',
    lowStockItems: 'low stock items',
    overdueAlerts: 'overdue',
    activeAssignments: 'active assignments',
    prepListsActive: 'Prep lists active',
    recentActivity: 'Recent Activity',
    viewAllCheckouts: 'View All Checkouts →',
    noRecentActivity: 'No recent activity yet. Check out or return items to see live updates.',
    inventoryByCategory: 'Inventory by Category',
    inventorySubtitle: 'Browse, search, and manage all equipment organized by closet and category.',
    seedSampleData: 'Seed Sample Data',
    addMaterial: 'Add Material',
    editMaterial: 'Edit Material',
    searchPlaceholder: 'Search name, SKU, notes...',
    allCategories: 'All Categories',
    allClosets: 'All Closets',
    allTeachers: 'All Teachers',
    filterAllAvail: 'All Availability',
    filterAvailable: 'Available Now',
    filterLowStock: 'Low Stock (≤ 2)',
    filterOutOfStock: 'Out of Stock (0)',
    noMaterialsMatch: 'No materials match your filters',
    noMaterialsHint: 'Try clearing filters or add a new item using your camera.',
    availShort: 'Avail',
    checkOutBtn: 'Check Out',
    noPhoto: 'No photo',
    checkoutsSubtitle: 'Track all equipment currently assigned to teachers and process returns.',
    newCheckout: 'New Checkout',
    statusActiveCheckouts: 'Currently Checked Out',
    statusOverdueOnly: 'Overdue Only',
    statusReturnedHistory: 'Returned History',
    noCheckoutsFound: 'No checkout records found for this filter.',
    heldBy: 'Held by',
    outLabel: 'Out',
    dueLabel: 'Due',
    overdueBadge: 'Overdue',
    returnedBadge: 'Returned',
    markReturned: 'Mark Returned',
    sessionsSubtitle: 'Plan needed materials for classes & workshops, verify stock, and check out in one click.',
    createSessionList: 'Create Session List',
    editSessionList: 'Edit Session Prep List',
    noSessionsYet: 'No session prep lists yet',
    noSessionsHint: 'Create a list for your next workshop to verify stock and pack materials easily.',
    statusPlanned: 'Planned',
    statusCheckedOut: 'Checked Out',
    statusCompleted: 'Completed',
    inStock: 'In Stock',
    shortStock: 'Short',
    bulkCheckoutAll: 'Bulk Checkout All',
    bulkReturnAll: 'Bulk Return All',
    allReturnedMsg: 'All materials returned',
    orgSubtitle: 'Manage your storage closets and add new bilingual material categories anytime.',
    materialCategories: 'Material Categories',
    categoriesHint: 'Pre-loaded with your 7 core STEM & lab categories. Add more anytime.',
    catEnPlaceholder: 'Category Name (English)',
    catArPlaceholder: 'الاسم بالعربية (اختياري)',
    addBtn: 'Add',
    closetsStorage: 'Closets & Storage Locations',
    closetsHint: 'Define rooms, closets, or cabinets and see what is stored inside.',
    closetNamePlaceholder: 'e.g. Closet C - Robotics',
    closetDescPlaceholder: 'Room / Notes (optional)',
    itemsCount: 'items',
    teachersDirectory: 'Teachers Directory',
    teachersSubtitle: 'Manage teacher accounts and view what equipment each teacher currently holds.',
    addTeacherProfile: 'Add Teacher Profile',
    currentlyCheckedOut: 'Currently Checked Out',
    noItemsHeld: 'No items currently held.',
    componentPhoto: 'Component Photo (Camera or Upload)',
    noPhotoYet: 'No photo yet',
    openLiveCamera: 'Open Live Camera',
    takeSnapshot: 'Take Snapshot',
    cancelCamera: 'Cancel Camera',
    uploadPhoto: 'Upload / Phone Camera',
    photoCompressionHint: 'Images are automatically resized & compressed for fast cloud storage.',
    removePhoto: 'Remove Photo',
    componentName: 'Component Name *',
    matNamePlaceholder: 'e.g. Arduino Uno R3 Starter Kit',
    categoryLabel: 'Category *',
    closetLabel: 'Closet / Location *',
    shelfLabel: 'Shelf / Bin Label',
    shelfPlaceholder: 'e.g. Shelf 2, Bin B4',
    totalQty: 'Total Qty *',
    conditionLabel: 'Condition',
    condExcellent: 'Excellent',
    condGood: 'Good',
    condFair: 'Fair',
    condRepair: 'Needs Repair',
    specsLabel: 'Model / Specs / SKU',
    specsPlaceholder: 'e.g. ATmega328P, USB-B cable included',
    notesLabel: 'Detailed Notes',
    notesPlaceholder: 'Handling instructions, missing parts, charger info...',
    cancel: 'Cancel',
    confirm: 'Confirm',
    saveMaterial: 'Save Material',
    checkOutMaterial: 'Check Out Material',
    selectMaterial: 'Select Material *',
    assignTeacher: 'Assign to Teacher *',
    quantity: 'Quantity *',
    expectedReturn: 'Expected Return *',
    sessionPurpose: 'Session / Purpose',
    purposePlaceholder: 'e.g. Saturday Robotics Workshop',
    confirmCheckout: 'Confirm Checkout',
    sessionTitle: 'Session Title *',
    sessTitlePlaceholder: 'e.g. Intro to Arduino & Sensors',
    sessionDate: 'Session Date *',
    assignedTeacher: 'Assigned Teacher *',
    categoryTopic: 'Category / Topic',
    sessNotesPlaceholder: 'Room number, setup instructions...',
    neededMaterials: 'Needed Materials',
    addItemBtn: '+ Add Item',
    noItemsAddedYet: 'No materials added yet. Select items above.',
    removeBtn: 'Remove',
    saveSessionList: 'Save Session List',
    saveTeacher: 'Save Teacher',
    sessionPackingChecklist: 'Session Packing Checklist',
    printSavePdf: 'Print / Save PDF',
    printDone: 'Done',
    printMaterial: 'Material',
    printQty: 'Qty',
    printLocation: 'Closet & Shelf',
    lowStockAlertTitle: 'Low Stock Alert',
    overdueAlertTitle: 'Overdue Checkouts',
    invalidCredentials: 'Invalid email or password. Try "Demo Admin Login" or create a new account.',
    emailExists: 'A teacher account with this email already exists.'
  },
  ar: {
    appName: 'مركز شباب الابتكار EduVault',
    shortBrandTitle: 'مركز شباب الابتكار',
    appSubtitle: 'نظام إدارة مخزون ومعدات المركز التعليمي والجلسات',
    switchLangText: 'English',
    teacherLogin: 'تسجيل دخول المعلم',
    createAccount: 'إنشاء حساب معلم',
    connectingDb: 'جاري الاتصال بـ Supabase...',
    connectedDb: 'متصل بـ Supabase',
    setupNeeded: 'يلزم إنشاء جدول Supabase',
    viewSql: 'عرض SQL',
    emailAddress: 'البريد الإلكتروني',
    emailPlaceholder: 'teacher@yic.org',
    password: 'كلمة المرور',
    createPasswordPlaceholder: 'أنشئ كلمة مرور',
    signIn: 'تسجيل الدخول',
    orQuickAccess: 'أو دخول سريع',
    demoAdminLogin: 'دخول تجريبي كمسؤول',
    fullName: 'الاسم الكامل',
    fullNamePlaceholder: 'مثال: د. سارة العلي',
    department: 'التخصص / القسم',
    deptPlaceholder: 'مثال: الروبوتات',
    role: 'الصلاحية',
    roleTeacher: 'معلم',
    roleAdmin: 'مسؤول',
    createAndEnter: 'إنشاء الحساب والدخول',
    signOut: 'تسجيل الخروج',
    navDashboard: 'لوحة التحكم',
    navInventory: 'المخزون والخزائن',
    navCheckouts: 'من لديه ماذا',
    navSessions: 'قوائم تحضير الجلسات',
    navOrganization: 'الخزائن والفئات',
    navTeachers: 'المعلمون',
    mobHome: 'الرئيسية',
    mobStock: 'المخزون',
    mobOut: 'المُعار',
    mobPrep: 'الجلسات',
    mobSetup: 'الإعدادات',
    mobStaff: 'المعلمون',
    dashboardTitle: 'نظرة عامة على لوحة التحكم',
    dashboardSubtitle: 'حالة فورية لمعدات وخزائن وجلسات مركز شباب الابتكار.',
    addMaterialCamera: 'إضافة مادة بالكاميرا',
    checkOutItem: 'إعارة / تسليم مادة',
    planSessionList: 'تحضير قائمة جلسة',
    statTotalMaterials: 'إجمالي المواد',
    statAvailableUnits: 'الوحدات المتوفرة',
    statCheckedOut: 'المواد المُعارة',
    statUpcomingSessions: 'الجلسات القادمة',
    totalUnitsLabel: 'وحدة إجمالية',
    lowStockItems: 'مواد منخفضة المخزون',
    overdueAlerts: 'متأخرة التسليم',
    activeAssignments: 'عُهد نشطة',
    prepListsActive: 'قوائم تحضير نشطة',
    recentActivity: 'النشاط الأخير',
    viewAllCheckouts: 'عرض جميع الإعارات ←',
    noRecentActivity: 'لا يوجد نشاط حديث بعد. قم بإعارة أو إرجاع المواد لمتابعة التحديثات.',
    inventoryByCategory: 'المخزون حسب الفئة',
    inventorySubtitle: 'تصفح وابحث وأدر جميع المعدات المنظمة حسب الخزانة والفئة.',
    seedSampleData: 'إضافة بيانات تجريبية',
    addMaterial: 'إضافة مادة',
    editMaterial: 'تعديل المادة',
    searchPlaceholder: 'ابحث بالاسم، المواصفات، الملاحظات...',
    allCategories: 'جميع الفئات',
    allClosets: 'جميع الخزائن',
    allTeachers: 'جميع المعلمين',
    filterAllAvail: 'كل الحالات',
    filterAvailable: 'متوفر الآن',
    filterLowStock: 'مخزون منخفض (≤ 2)',
    filterOutOfStock: 'نفد المخزون (0)',
    noMaterialsMatch: 'لا توجد مواد تطابق البحث',
    noMaterialsHint: 'جرب مسح الفلاتر أو أضف مادة جديدة باستخدام الكاميرا.',
    availShort: 'متوفر',
    checkOutBtn: 'إعارة',
    noPhoto: 'بدون صورة',
    checkoutsSubtitle: 'تتبع جميع المعدات المسلمة للمعلمين ومعالجة الإرجاع بضغطة زر.',
    newCheckout: 'إعارة جديدة',
    statusActiveCheckouts: 'المُعار حالياً',
    statusOverdueOnly: 'المتأخرة فقط',
    statusReturnedHistory: 'سجل المُرجَع',
    noCheckoutsFound: 'لا توجد سجلات إعارة لهذا الفلتر.',
    heldBy: 'لدى',
    outLabel: 'تاريخ الإعارة',
    dueLabel: 'تاريخ الإرجاع',
    overdueBadge: 'متأخر',
    returnedBadge: 'تم الإرجاع',
    markReturned: 'تأكيد الإرجاع',
    sessionsSubtitle: 'خطط للمواد المطلوبة للورش والجلسات، وتحقق من التوفر، وقم بالإعارة دفعة واحدة.',
    createSessionList: 'إنشاء قائمة جلسة',
    editSessionList: 'تعديل قائمة الجلسة',
    noSessionsYet: 'لا توجد قوائم جلسات بعد',
    noSessionsHint: 'أنشئ قائمة لورشتك القادمة للتحقق من المخزون وتجهيز المواد بسهولة.',
    statusPlanned: 'مخطط لها',
    statusCheckedOut: 'تم تسليم المواد',
    statusCompleted: 'مكتملة',
    inStock: 'متوفر',
    shortStock: 'نقص',
    bulkCheckoutAll: 'إعارة جميع مواد الجلسة',
    bulkReturnAll: 'إرجاع جميع مواد الجلسة',
    allReturnedMsg: 'تم إرجاع جميع المواد',
    orgSubtitle: 'إدارة خزائن التخزين وإضافة فئات جديدة باللغتين العربية والإنجليزية في أي وقت.',
    materialCategories: 'فئات المواد',
    categoriesHint: 'تتضمن الفئات السبع الأساسية ويمكنك إضافة المزيد مستقبلاً.',
    catEnPlaceholder: 'اسم الفئة (إنجليزي)',
    catArPlaceholder: 'اسم الفئة (عربي)',
    addBtn: 'إضافة',
    closetsStorage: 'الخزائن وأماكن التخزين',
    closetsHint: 'حدد الغرف والخزائن وتابع المواد المخزنة بداخل كل خزانة.',
    closetNamePlaceholder: 'مثال: خزانة ج - الروبوتات',
    closetDescPlaceholder: 'الغرفة / ملاحظات (اختياري)',
    itemsCount: 'مواد',
    teachersDirectory: 'دليل المعلمين',
    teachersSubtitle: 'إدارة حسابات المعلمين ومعرفة المعدات الموجودة بحوزة كل معلم حالياً.',
    addTeacherProfile: 'إضافة ملف معلم',
    currentlyCheckedOut: 'المواد بحوزته حالياً',
    noItemsHeld: 'لا توجد مواد بحوزته حالياً.',
    componentPhoto: 'صورة المادة (كاميرا أو رفع ملف)',
    noPhotoYet: 'لا توجد صورة بعد',
    openLiveCamera: 'فتح الكاميرا المباشرة',
    takeSnapshot: 'التقاط صورة',
    cancelCamera: 'إغلاق الكاميرا',
    uploadPhoto: 'رفع صورة / كاميرا الهاتف',
    photoCompressionHint: 'يتم ضغط الصور تلقائياً لحفظها بسرعة في السحابة.',
    removePhoto: 'حذف الصورة',
    componentName: 'اسم المادة *',
    matNamePlaceholder: 'مثال: حقيبة أردوينو أونو R3',
    categoryLabel: 'الفئة *',
    closetLabel: 'الخزانة / الموقع *',
    shelfLabel: 'الرف / الصندوق',
    shelfPlaceholder: 'مثال: الرف 2، صندوق B4',
    totalQty: 'الكمية الإجمالية *',
    conditionLabel: 'الحالة',
    condExcellent: 'ممتازة',
    condGood: 'جيدة',
    condFair: 'متوسطة',
    condRepair: 'تحتاج صيانة',
    specsLabel: 'الموديل / المواصفات / SKU',
    specsPlaceholder: 'مثال: ATmega328P، يشمل كابل USB',
    notesLabel: 'ملاحظات تفصيلية',
    notesPlaceholder: 'تعليمات الاستخدام، القطع الناقصة، الشواحن...',
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    saveMaterial: 'حفظ المادة',
    checkOutMaterial: 'إعارة مادة',
    selectMaterial: 'اختر المادة *',
    assignTeacher: 'تعيين للمعلم *',
    quantity: 'الكمية *',
    expectedReturn: 'تاريخ الإرجاع المتوقع *',
    sessionPurpose: 'الجلسة / الغرض',
    purposePlaceholder: 'مثال: ورشة الروبوتات يوم السبت',
    confirmCheckout: 'تأكيد الإعارة',
    sessionTitle: 'عنوان الجلسة *',
    sessTitlePlaceholder: 'مثال: مقدمة في الأردوينو والحساسات',
    sessionDate: 'تاريخ الجلسة *',
    assignedTeacher: 'المعلم المسؤول *',
    categoryTopic: 'الفئة / الموضوع',
    sessNotesPlaceholder: 'رقم القاعة، تعليمات التجهيز...',
    neededMaterials: 'المواد المطلوبة',
    addItemBtn: '+ إضافة مادة',
    noItemsAddedYet: 'لم تتم إضافة مواد بعد. اختر من القائمة أعلاه.',
    removeBtn: 'حذف',
    saveSessionList: 'حفظ قائمة الجلسة',
    saveTeacher: 'حفظ المعلم',
    sessionPackingChecklist: 'قائمة تجهيز مواد الجلسة',
    printSavePdf: 'طباعة / حفظ PDF',
    printDone: 'تم',
    printMaterial: 'المادة',
    printQty: 'الكمية',
    printLocation: 'الخزانة والرف',
    lowStockAlertTitle: 'تنبيه انخفاض المخزون',
    overdueAlertTitle: 'إعارات متأخرة التسليم',
    invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. جرب "دخول تجريبي كمسؤول".',
    emailExists: 'يوجد حساب معلم مسجل بهذا البريد الإلكتروني بالفعل.'
  }
};

const DEFAULT_CATEGORIES = [
  { name: 'Robotics', nameAr: 'الروبوتات', emoji: '🤖', color: 'navy' },
  { name: 'Electronics', nameAr: 'الإلكترونيات', emoji: '⚡', color: 'orange' },
  { name: 'Coding and AI', nameAr: 'البرمجة والذكاء الاصطناعي', emoji: '💻', color: 'sky' },
  { name: 'Astronomy', nameAr: 'علم الفلك', emoji: '🔭', color: 'violet' },
  { name: '3D modeling and Printing', nameAr: 'النمذجة والطباعة ثلاثية الأبعاد', emoji: '🖨️', color: 'green' },
  { name: 'Photography and podcast', nameAr: 'التصوير والبودكاست', emoji: '🎙️', color: 'rose' },
  { name: 'Chemistry lab', nameAr: 'مختبر الكيمياء', emoji: '🧪', color: 'green' }
];

const DEFAULT_CLOSETS = [
  { name: 'Closet A — Tech & Robotics', description: 'Main STEM Room, Left Wall' },
  { name: 'Closet B — Lab & Science', description: 'Science Lab, Locked Cabinet' },
  { name: 'Closet C — Media Studio', description: 'Photography & Podcast Room' },
  { name: 'Closet D — 3D & FabLab', description: 'Maker Space, Near Printers' },
  { name: 'Astronomy Storage', description: 'Rooftop Access Hallway' }
];

const COLOR_CLASSES = {
  navy: 'bg-[#1B365D]/10 text-[#1B365D] border-[#1B365D]/20',
  sky: 'bg-[#22A7F0]/15 text-[#0d74ad] border-[#22A7F0]/30',
  green: 'bg-[#39B54A]/15 text-[#237a2f] border-[#39B54A]/30',
  orange: 'bg-[#F7941D]/15 text-[#b36205] border-[#F7941D]/30',
  violet: 'bg-violet-50 text-violet-700 border-violet-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200'
};

function optimizeImageDataUrl(rawDataUrl, maxDim = 640, quality = 0.78) {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [currentTeacher, setCurrentTeacher] = useState(null);
  const [authTab, setAuthTab] = useState('login');
  const [dbStatus, setDbStatus] = useState('connecting');

  const [categories, setCategories] = useState([]);
  const [closets, setClosets] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [checkouts, setCheckouts] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [logs, setLogs] = useState([]);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', department: '', role: 'Teacher' });
  const [signupError, setSignupError] = useState('');

  const [invSearch, setInvSearch] = useState('');
  const [invCatFilter, setInvCatFilter] = useState('all');
  const [invClosetFilter, setInvClosetFilter] = useState('all');
  const [invStatusFilter, setInvStatusFilter] = useState('all');
  const [coTeacherFilter, setCoTeacherFilter] = useState('all');
  const [coStatusFilter, setCoStatusFilter] = useState('active');

  const [newCat, setNewCat] = useState({ emoji: '📦', name: '', nameAr: '', color: 'navy' });
  const [newCloset, setNewCloset] = useState({ name: '', description: '' });

  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    id: '', name: '', category: '', closet: '', shelf: '', totalQty: 1, condition: 'Good', specs: '', notes: '', photo: ''
  });
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({ materialId: '', teacherId: '', qty: 1, dueDate: '', purpose: '' });

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [sessionForm, setSessionForm] = useState({ id: '', title: '', date: '', teacherId: '', category: '', notes: '', items: [] });
  const [sessAddMatId, setSessAddMatId] = useState('');
  const [sessAddMatQty, setSessAddMatQty] = useState(1);

  const [teacherModalOpen, setTeacherModalOpen] = useState(false);
  const [teacherForm, setTeacherForm] = useState({ name: '', email: '', password: '1234', department: '', role: 'Teacher' });

  const [printSession, setPrintSession] = useState(null);
  const [sqlModalOpen, setSqlModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [toasts, setToasts] = useState([]);
  const supabaseReadyRef = useRef(false);
  const didInitRef = useRef(false);

  const t = useCallback((key) => (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key, [lang]);

  const getCategoryDisplayName = useCallback((catName) => {
    const found = categories.find((c) => c.name === catName);
    if (lang === 'ar') {
      if (found && found.nameAr) return found.nameAr;
      const def = DEFAULT_CATEGORIES.find((d) => d.name === catName);
      if (def) return def.nameAr;
    }
    return catName;
  }, [categories, lang]);

  const getConditionLabel = useCallback((cond) => {
    if (cond === 'Excellent') return t('condExcellent');
    if (cond === 'Good') return t('condGood');
    if (cond === 'Fair') return t('condFair');
    if (cond === 'Needs Repair') return t('condRepair');
    return cond;
  }, [t]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3200);
  }, []);

  useEffect(() => {
    const isAr = lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = t('appName');
  }, [lang, t]);

  useEffect(() => {
    if (dbStatus === 'connecting') return;
    try {
      localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify({ categories, closets, materials, teachers, checkouts, sessions, logs }));
    } catch {}
  }, [dbStatus, categories, closets, materials, teachers, checkouts, sessions, logs]);

  const setCollectionState = useCallback((col, updater) => {
    switch (col) {
      case 'categories': setCategories(updater); break;
      case 'closets': setClosets(updater); break;
      case 'materials': setMaterials(updater); break;
      case 'teachers': setTeachers(updater); break;
      case 'checkouts': setCheckouts(updater); break;
      case 'sessions': setSessions(updater); break;
      case 'logs': setLogs(updater); break;
      default: break;
    }
  }, []);

  const dbAdd = useCallback(async (collectionName, dataObj) => {
    const payload = { ...dataObj };
    delete payload.id;
    if (supabaseReadyRef.current) {
      const { data, error } = await supabase.from(SUPABASE_TABLE).insert([{ collection: collectionName, data: payload }]).select('id, data').single();
      if (error) throw error;
      const created = { id: data.id, ...(data.data || {}) };
      setCollectionState(collectionName, (prev) => [created, ...prev]);
      return created;
    } else {
      const id = `loc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const created = { id, ...payload };
      setCollectionState(collectionName, (prev) => [created, ...prev]);
      return created;
    }
  }, [setCollectionState]);

  const dbUpdate = useCallback(async (collectionName, id, partialData, currentList) => {
    const existing = currentList.find((item) => item.id === id);
    const merged = existing ? { ...existing, ...partialData } : { ...partialData };
    delete merged.id;
    setCollectionState(collectionName, (prev) => prev.map((item) => (item.id === id ? { ...item, ...partialData } : item)));
    if (supabaseReadyRef.current) {
      const { error } = await supabase.from(SUPABASE_TABLE).update({ data: merged }).eq('id', id);
      if (error) showToast('Database update error.', 'error');
    }
  }, [setCollectionState, showToast]);

  const dbDelete = useCallback(async (collectionName, id) => {
    setCollectionState(collectionName, (prev) => prev.filter((item) => item.id !== id));
    if (supabaseReadyRef.current) {
      const { error } = await supabase.from(SUPABASE_TABLE).delete().eq('id', id);
      if (error) showToast('Database delete error.', 'error');
    }
  }, [setCollectionState, showToast]);

  const seedSampleData = useCallback(async (notify = true, teacherIdForDemo = null) => {
    const sampleItems = [
      { name: 'LEGO Spike Prime Robotics Kit', category: 'Robotics', closet: 'Closet A — Tech & Robotics', shelf: 'Shelf 1, Bin A1', totalQty: 8, availableQty: 6, condition: 'Excellent', specs: 'Hub + 3 Motors + Color/Distance Sensors', notes: 'Check rechargeable batteries before class.' },
      { name: 'Arduino Uno R3 Starter Kit', category: 'Electronics', closet: 'Closet A — Tech & Robotics', shelf: 'Shelf 2, Bin B3', totalQty: 15, availableQty: 15, condition: 'Excellent', specs: 'ATmega328P, Breadboard, Jumper Wires, LEDs', notes: 'Includes USB-B cables.' },
      { name: 'Raspberry Pi 5 AI Vision Kit', category: 'Coding and AI', closet: 'Closet A — Tech & Robotics', shelf: 'Shelf 3, Bin C1', totalQty: 6, availableQty: 6, condition: 'Excellent', specs: '8GB RAM, AI Camera Module, 64GB SD', notes: 'Pre-flashed with Python & OpenCV.' },
      { name: 'Celestron NexStar 6SE Telescope', category: 'Astronomy', closet: 'Astronomy Storage', shelf: 'Floor Stand 1', totalQty: 2, availableQty: 2, condition: 'Good', specs: '6-inch Schmidt-Cassegrain, GoTo Mount', notes: 'Handle optical tube with care.' },
      { name: 'PLA Filament Spools (1kg Assorted)', category: '3D modeling and Printing', closet: 'Closet D — 3D & FabLab', shelf: 'Rack 2', totalQty: 12, availableQty: 12, condition: 'Excellent', specs: '1.75mm diameter, White/Blue/Orange/Green', notes: 'Keep sealed in dry bags.' },
      { name: 'Rode PodMic USB & Boom Arm', category: 'Photography and podcast', closet: 'Closet C — Media Studio', shelf: 'Shelf 1', totalQty: 4, availableQty: 4, condition: 'Good', specs: 'XLR / USB-C Dynamic Broadcast Mic', notes: 'Pop filters stored in pouch.' },
      { name: 'Borosilicate Beaker Set (50ml–500ml)', category: 'Chemistry lab', closet: 'Closet B — Lab & Science', shelf: 'Upper Shelf 1', totalQty: 10, availableQty: 10, condition: 'Good', specs: 'Heat-resistant 3.3 Borosilicate Glass', notes: 'Inspect for cracks before use.' }
    ];
    const createdRefs = [];
    for (const item of sampleItems) {
      const created = await dbAdd('materials', { ...item, photo: '', createdAt: Date.now() });
      createdRefs.push(created);
    }
    if (!notify && createdRefs.length >= 2) {
      const due = new Date();
      due.setDate(due.getDate() + 2);
      const dueStr = due.toISOString().split('T')[0];
      await dbAdd('checkouts', {
        materialId: createdRefs[0].id, materialName: createdRefs[0].name, materialPhoto: '',
        teacherId: teacherIdForDemo || 'demo', teacherName: 'Dr. Sarah Chen',
        qty: 2, dueDate: dueStr, purpose: 'Robotics Club Prep', status: 'active', checkoutDate: Date.now()
      });
      await dbAdd('sessions', {
        title: 'Intro to Robotics & Sensors', date: dueStr, teacherId: teacherIdForDemo || 'demo',
        teacherName: 'Dr. Sarah Chen', category: 'Robotics', notes: 'STEM Room 101 — 12 students', status: 'planned',
        items: [
          { materialId: createdRefs[0].id, materialName: createdRefs[0].name, qty: 4, packed: true },
          { materialId: createdRefs[1].id, materialName: createdRefs[1].name, qty: 6, packed: false }
        ],
        createdAt: Date.now()
      });
      await dbAdd('logs', { type: 'checkout', message: `Dr. Sarah Chen → 2x ${createdRefs[0].name}`, timestamp: Date.now() });
    }
    if (notify) showToast('Sample materials added!', 'success');
  }, [dbAdd, showToast]);

  const initDatabase = useCallback(async () => {
    setDbStatus('connecting');
    try {
      const { data: rows, error } = await supabase.from(SUPABASE_TABLE).select('id, collection, data');
      if (error) throw error;
      supabaseReadyRef.current = true;
      setDbStatus('connected');

      const buckets = { categories: [], closets: [], materials: [], teachers: [], checkouts: [], sessions: [], logs: [] };
      for (const row of rows || []) {
        if (buckets[row.collection]) buckets[row.collection].push({ id: row.id, ...(row.data || {}) });
      }
      setCategories(buckets.categories);
      setClosets(buckets.closets);
      setMaterials(buckets.materials);
      setTeachers(buckets.teachers);
      setCheckouts(buckets.checkouts);
      setSessions(buckets.sessions);
      setLogs(buckets.logs);

      if (buckets.categories.length === 0) {
        for (const c of DEFAULT_CATEGORIES) await dbAdd('categories', { ...c, createdAt: Date.now() });
      }
      if (buckets.closets.length === 0) {
        for (const cl of DEFAULT_CLOSETS) await dbAdd('closets', { ...cl, createdAt: Date.now() });
      }
      let defaultTeacherId = buckets.teachers[0]?.id || null;
      if (buckets.teachers.length === 0) {
        const t1 = await dbAdd('teachers', { name: 'Dr. Sarah Chen', email: 'admin@yic.org', password: 'admin', department: 'Robotics & AI', role: 'Admin', createdAt: Date.now() });
        defaultTeacherId = t1.id;
        await dbAdd('teachers', { name: 'Prof. Omar Benali', email: 'omar@yic.org', password: '1234', department: 'Chemistry & Astronomy', role: 'Teacher', createdAt: Date.now() });
      }
      if (buckets.materials.length === 0) await seedSampleData(false, defaultTeacherId);
    } catch {
      supabaseReadyRef.current = false;
      setDbStatus('setup_needed');
      let loaded = false;
      try {
        const raw = localStorage.getItem(LOCAL_FALLBACK_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setCategories(parsed.categories || []);
          setClosets(parsed.closets || []);
          setMaterials(parsed.materials || []);
          setTeachers(parsed.teachers || []);
          setCheckouts(parsed.checkouts || []);
          setSessions(parsed.sessions || []);
          setLogs(parsed.logs || []);
          loaded = (parsed.categories || []).length > 0;
        }
      } catch {}
      if (!loaded) {
        for (const c of DEFAULT_CATEGORIES) await dbAdd('categories', { ...c, createdAt: Date.now() });
        for (const cl of DEFAULT_CLOSETS) await dbAdd('closets', { ...cl, createdAt: Date.now() });
        const t1 = await dbAdd('teachers', { name: 'Dr. Sarah Chen', email: 'admin@yic.org', password: 'admin', department: 'Robotics & AI', role: 'Admin', createdAt: Date.now() });
        await dbAdd('teachers', { name: 'Prof. Omar Benali', email: 'omar@yic.org', password: '1234', department: 'Chemistry & Astronomy', role: 'Teacher', createdAt: Date.now() });
        await seedSampleData(false, t1.id);
      }
    }
  }, [dbAdd, seedSampleData]);

  useEffect(() => {
    // Guard against React StrictMode's double effect invocation, which would
    // otherwise seed the database twice (duplicate categories, teachers, etc.).
    if (didInitRef.current) return;
    didInitRef.current = true;
    initDatabase();
  }, [initDatabase]);

  const handleLogin = (e) => {
    e.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    const found = teachers.find((tr) => (tr.email || '').toLowerCase() === email && tr.password === loginPassword);
    if (!found) { setLoginError(t('invalidCredentials')); return; }
    setLoginError('');
    setCurrentTeacher(found);
    setCurrentTab('dashboard');
  };

  const handleDemoLogin = () => {
    const admin = teachers[0] || { id: 'demo-admin', name: 'Dr. Sarah Chen', email: 'admin@yic.org', department: 'Robotics & AI', role: 'Admin' };
    setCurrentTeacher(admin);
    setCurrentTab('dashboard');
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    const email = signupForm.email.trim().toLowerCase();
    if (teachers.some((tr) => (tr.email || '').toLowerCase() === email)) { setSignupError(t('emailExists')); return; }
    setSignupError('');
    const created = await dbAdd('teachers', { name: signupForm.name.trim(), email, password: signupForm.password, department: signupForm.department.trim(), role: signupForm.role, createdAt: Date.now() });
    showToast(`${created.name} — Account created!`, 'success');
    setCurrentTeacher(created);
    setCurrentTab('dashboard');
  };

  const stopLiveCamera = useCallback(() => {
    if (streamRef.current) { streamRef.current.getTracks().forEach((track) => track.stop()); streamRef.current = null; }
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
  }, []);

  const startLiveCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = stream; }, 50);
    } catch { showToast('Camera unavailable. Use Upload / Phone Camera.', 'error'); }
  };

  const captureSnapshot = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 420 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    setMaterialForm((prev) => ({ ...prev, photo: canvas.toDataURL('image/jpeg', 0.68) }));
    stopLiveCamera();
    showToast('Photo captured!', 'success');
  };

  const handleMaterialPhotoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const compressed = await optimizeImageDataUrl(ev.target.result, 420, 0.68);
      setMaterialForm((prev) => ({ ...prev, photo: compressed }));
    };
    reader.readAsDataURL(file);
  };

  const openMaterialModal = (mat = null) => {
    stopLiveCamera();
    if (mat) {
      setMaterialForm({ id: mat.id, name: mat.name || '', category: mat.category || categories[0]?.name || '', closet: mat.closet || closets[0]?.name || '', shelf: mat.shelf || '', totalQty: mat.totalQty || 1, condition: mat.condition || 'Good', specs: mat.specs || '', notes: mat.notes || '', photo: mat.photo || '' });
    } else {
      setMaterialForm({ id: '', name: '', category: categories[0]?.name || '', closet: closets[0]?.name || '', shelf: '', totalQty: 1, condition: 'Good', specs: '', notes: '', photo: '' });
    }
    setMaterialModalOpen(true);
  };

  const handleSaveMaterial = async (e) => {
    e.preventDefault();
    const totalQty = Math.max(1, parseInt(materialForm.totalQty, 10) || 1);
    const payload = { name: materialForm.name.trim(), category: materialForm.category, closet: materialForm.closet, shelf: materialForm.shelf.trim(), totalQty, condition: materialForm.condition, specs: materialForm.specs.trim(), notes: materialForm.notes.trim(), photo: materialForm.photo || '' };
    if (materialForm.id) {
      const existing = materials.find((m) => m.id === materialForm.id);
      const checkedOutCount = Math.max(0, (Number(existing?.totalQty) || 0) - (Number(existing?.availableQty) || 0));
      payload.availableQty = Math.max(0, totalQty - checkedOutCount);
      await dbUpdate('materials', materialForm.id, payload, materials);
      showToast('Material updated!', 'success');
    } else {
      payload.availableQty = totalQty;
      payload.createdAt = Date.now();
      await dbAdd('materials', payload);
      showToast('Material added!', 'success');
    }
    stopLiveCamera();
    setMaterialModalOpen(false);
  };

  const openCheckoutModal = (preselectMaterialId = null) => {
    const availMats = materials.filter((m) => (Number(m.availableQty) || 0) > 0);
    if (availMats.length === 0) { showToast('No materials currently available.', 'error'); return; }
    const due = new Date();
    due.setDate(due.getDate() + 3);
    const chosenMat = preselectMaterialId && availMats.some((m) => m.id === preselectMaterialId) ? preselectMaterialId : availMats[0].id;
    const chosenTeacher = currentTeacher && teachers.some((tr) => tr.id === currentTeacher.id) ? currentTeacher.id : teachers[0]?.id || '';
    setCheckoutForm({ materialId: chosenMat, teacherId: chosenTeacher, qty: 1, dueDate: due.toISOString().split('T')[0], purpose: '' });
    setCheckoutModalOpen(true);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const mat = materials.find((m) => m.id === checkoutForm.materialId);
    const teacher = teachers.find((tr) => tr.id === checkoutForm.teacherId);
    const qty = Math.max(1, parseInt(checkoutForm.qty, 10) || 1);
    if (!mat || !teacher || qty > (Number(mat.availableQty) || 0)) return;
    await dbAdd('checkouts', { materialId: mat.id, materialName: mat.name, materialPhoto: mat.photo || '', teacherId: teacher.id, teacherName: teacher.name, qty, dueDate: checkoutForm.dueDate, purpose: checkoutForm.purpose.trim() || 'General Use', status: 'active', checkoutDate: Date.now() });
    await dbUpdate('materials', mat.id, { availableQty: Math.max(0, (Number(mat.availableQty) || 0) - qty) }, materials);
    await dbAdd('logs', { type: 'checkout', message: `${teacher.name} → ${qty}x ${mat.name}`, timestamp: Date.now() });
    setCheckoutModalOpen(false);
    showToast(`${qty}x ${mat.name} → ${teacher.name}`, 'success');
  };

  const handleReturnItem = async (co) => {
    if (!co || co.status === 'returned') return;
    await dbUpdate('checkouts', co.id, { status: 'returned', returnedAt: Date.now() }, checkouts);
    const mat = materials.find((m) => m.id === co.materialId);
    if (mat) {
      const newAvail = Math.min(Number(mat.totalQty) || 0, (Number(mat.availableQty) || 0) + (Number(co.qty) || 0));
      await dbUpdate('materials', mat.id, { availableQty: newAvail }, materials);
    }
    await dbAdd('logs', { type: 'return', message: `${co.teacherName} ↩ ${co.qty}x ${co.materialName}`, timestamp: Date.now() });
    showToast(`Returned ${co.qty}x ${co.materialName}!`, 'success');
  };

  const openSessionModal = (sess = null) => {
    setSessAddMatId(materials[0]?.id || '');
    setSessAddMatQty(1);
    if (sess) {
      setSessionForm({ id: sess.id, title: sess.title || '', date: sess.date || new Date().toISOString().split('T')[0], teacherId: sess.teacherId || teachers[0]?.id || '', category: sess.category || categories[0]?.name || '', notes: sess.notes || '', items: (sess.items || []).map((i) => ({ ...i })) });
    } else {
      setSessionForm({ id: '', title: '', date: new Date().toISOString().split('T')[0], teacherId: currentTeacher?.id || teachers[0]?.id || '', category: categories[0]?.name || '', notes: '', items: [] });
    }
    setSessionModalOpen(true);
  };

  const addDraftSessionItem = () => {
    const mat = materials.find((m) => m.id === sessAddMatId);
    if (!mat) return;
    const qty = Math.max(1, parseInt(sessAddMatQty, 10) || 1);
    setSessionForm((prev) => {
      const exists = prev.items.find((i) => i.materialId === mat.id);
      if (exists) return { ...prev, items: prev.items.map((i) => (i.materialId === mat.id ? { ...i, qty: i.qty + qty } : i)) };
      return { ...prev, items: [...prev.items, { materialId: mat.id, materialName: mat.name, qty, packed: false }] };
    });
  };

  const handleSaveSession = async (e) => {
    e.preventDefault();
    const teacher = teachers.find((tr) => tr.id === sessionForm.teacherId);
    const payload = { title: sessionForm.title.trim(), date: sessionForm.date, teacherId: sessionForm.teacherId, teacherName: teacher ? teacher.name : '—', category: sessionForm.category, notes: sessionForm.notes.trim(), items: sessionForm.items };
    if (sessionForm.id) { await dbUpdate('sessions', sessionForm.id, payload, sessions); showToast('Session updated!', 'success'); }
    else { payload.status = 'planned'; payload.createdAt = Date.now(); await dbAdd('sessions', payload); showToast('Session created!', 'success'); }
    setSessionModalOpen(false);
  };

  const toggleSessionItemPacked = async (sess, idx) => {
    const items = (sess.items || []).map((it, i) => (i === idx ? { ...it, packed: !it.packed } : it));
    await dbUpdate('sessions', sess.id, { items }, sessions);
  };

  const checkoutAllForSession = async (sess) => {
    if (!sess.items || sess.items.length === 0) return;
    for (const item of sess.items) {
      const mat = materials.find((m) => m.id === item.materialId);
      if (!mat || (Number(mat.availableQty) || 0) < item.qty) { showToast(`Insufficient stock: ${item.materialName}`, 'error'); return; }
    }
    const checkoutIds = [];
    for (const item of sess.items) {
      const mat = materials.find((m) => m.id === item.materialId);
      const co = await dbAdd('checkouts', { materialId: mat.id, materialName: mat.name, materialPhoto: mat.photo || '', teacherId: sess.teacherId, teacherName: sess.teacherName, qty: item.qty, dueDate: sess.date, purpose: `Session: ${sess.title}`, status: 'active', checkoutDate: Date.now() });
      checkoutIds.push(co.id);
      await dbUpdate('materials', mat.id, { availableQty: Math.max(0, (Number(mat.availableQty) || 0) - item.qty) }, materials);
    }
    await dbUpdate('sessions', sess.id, { status: 'checked_out', checkoutIds }, sessions);
    await dbAdd('logs', { type: 'checkout', message: `${sess.teacherName} → Session "${sess.title}" (${sess.items.length} items)`, timestamp: Date.now() });
    showToast('Bulk checkout completed!', 'success');
  };

  const returnSessionMaterials = async (sess) => {
    for (const coId of sess.checkoutIds || []) {
      const co = checkouts.find((c) => c.id === coId);
      if (co) await handleReturnItem(co);
    }
    await dbUpdate('sessions', sess.id, { status: 'completed' }, sessions);
    showToast('Session materials returned!', 'success');
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const totalUnits = materials.reduce((s, m) => s + (Number(m.totalQty) || 0), 0);
    const availUnits = materials.reduce((s, m) => s + (Number(m.availableQty) || 0), 0);
    const lowStock = materials.filter((m) => (Number(m.availableQty) || 0) <= 2);
    const activeCheckouts = checkouts.filter((c) => c.status === 'active');
    const overdue = activeCheckouts.filter((c) => c.dueDate && c.dueDate < todayStr);
    const upcomingSessions = sessions.filter((s) => s.status !== 'completed').length;
    return { totalUnits, availUnits, lowStock, activeCheckouts, overdue, upcomingSessions };
  }, [materials, checkouts, sessions, todayStr]);

  const filteredMaterials = useMemo(() => {
    const q = invSearch.toLowerCase();
    return materials.filter((m) => {
      const matchSearch = !q || (m.name || '').toLowerCase().includes(q) || (m.specs || '').toLowerCase().includes(q) || (m.notes || '').toLowerCase().includes(q) || (m.shelf || '').toLowerCase().includes(q);
      const matchCat = invCatFilter === 'all' || m.category === invCatFilter;
      const matchCloset = invClosetFilter === 'all' || m.closet === invClosetFilter;
      const avail = Number(m.availableQty) || 0;
      let matchStatus = true;
      if (invStatusFilter === 'available') matchStatus = avail > 0;
      else if (invStatusFilter === 'low') matchStatus = avail > 0 && avail <= 2;
      else if (invStatusFilter === 'out') matchStatus = avail === 0;
      return matchSearch && matchCat && matchCloset && matchStatus;
    });
  }, [materials, invSearch, invCatFilter, invClosetFilter, invStatusFilter]);

  const filteredCheckouts = useMemo(() => {
    return checkouts.filter((c) => {
      const matchTeacher = coTeacherFilter === 'all' || c.teacherId === coTeacherFilter;
      let matchStatus = true;
      if (coStatusFilter === 'active') matchStatus = c.status === 'active';
      else if (coStatusFilter === 'overdue') matchStatus = c.status === 'active' && c.dueDate && c.dueDate < todayStr;
      else if (coStatusFilter === 'returned') matchStatus = c.status === 'returned';
      return matchTeacher && matchStatus;
    });
  }, [checkouts, coTeacherFilter, coStatusFilter, todayStr]);

  const selectedCoMat = materials.find((m) => m.id === checkoutForm.materialId);

  if (!currentTeacher) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#122645] via-[#1B365D] to-[#0f1f38] relative">
        <div className="absolute top-4 end-4 z-10">
          <button onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))} className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-md text-xs font-bold flex items-center gap-2 transition shadow-sm">
            <Globe className="w-4 h-4 text-[#22A7F0]" />
            <span>{t('switchLangText')}</span>
          </button>
        </div>
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/80">
          <div className="bg-white px-6 pt-7 pb-5 text-center border-b border-slate-100 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#1B365D] via-[#22A7F0] via-[#39B54A] to-[#F7941D]" />
            <h1 className="text-xl font-extrabold text-[#1B365D] tracking-tight">{t('appName')}</h1>
            <p className="text-slate-500 text-xs mt-1 font-medium">{t('appSubtitle')}</p>
          </div>
          <div className="flex border-b border-slate-200 bg-slate-50">
            <button onClick={() => setAuthTab('login')} className={`flex-1 py-3.5 text-sm transition ${authTab === 'login' ? 'font-bold text-[#1B365D] border-b-2 border-[#1B365D] bg-white' : 'font-semibold text-slate-500 hover:text-slate-700'}`}>{t('teacherLogin')}</button>
            <button onClick={() => setAuthTab('signup')} className={`flex-1 py-3.5 text-sm transition ${authTab === 'signup' ? 'font-bold text-[#1B365D] border-b-2 border-[#1B365D] bg-white' : 'font-semibold text-slate-500 hover:text-slate-700'}`}>{t('createAccount')}</button>
          </div>
          <div className="p-6">
            <div className="flex items-center justify-center gap-2 text-xs mb-4 bg-slate-100 py-2 px-3 rounded-xl">
              {dbStatus === 'connecting' && (<><span className="w-2 h-2 rounded-full bg-[#F7941D] animate-pulse" /><span className="text-slate-500">{t('connectingDb')}</span></>)}
              {dbStatus === 'connected' && (<><span className="w-2 h-2 rounded-full bg-[#39B54A]" /><span className="text-[#237a2f] font-semibold">{t('connectedDb')}</span></>)}
              {dbStatus === 'setup_needed' && (<><span className="w-2 h-2 rounded-full bg-[#F7941D]" /><span className="text-[#b36205] font-semibold">{t('setupNeeded')}</span><button type="button" onClick={() => setSqlModalOpen(true)} className="ms-1 underline text-[#1B365D] font-bold hover:text-[#22A7F0]">{t('viewSql')}</button></>)}
            </div>
            {authTab === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('emailAddress')}</label>
                  <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder={t('emailPlaceholder')} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">{t('password')}</label>
                  <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                </div>
                {loginError && <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">{loginError}</div>}
                <button type="submit" className="w-full py-3 bg-[#1B365D] hover:bg-[#122645] text-white font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-2"><LogIn className="w-4 h-4" /><span>{t('signIn')}</span></button>
                <div className="relative my-4"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div><div className="relative flex justify-center text-xs"><span className="px-2 bg-white text-slate-400">{t('orQuickAccess')}</span></div></div>
                <button type="button" onClick={handleDemoLogin} className="w-full py-2.5 bg-[#F7941D]/10 hover:bg-[#F7941D]/20 text-[#b86506] border border-[#F7941D]/30 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2"><Sparkles className="w-4 h-4 text-[#F7941D]" /><span>{t('demoAdminLogin')}</span></button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('fullName')}</label>
                  <input type="text" required value={signupForm.name} onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })} placeholder={t('fullNamePlaceholder')} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('emailAddress')}</label>
                  <input type="email" required value={signupForm.email} onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })} placeholder={t('emailPlaceholder')} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('password')}</label>
                  <input type="password" required minLength={4} value={signupForm.password} onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })} placeholder={t('createPasswordPlaceholder')} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('department')}</label>
                    <input type="text" required value={signupForm.department} onChange={(e) => setSignupForm({ ...signupForm, department: e.target.value })} placeholder={t('deptPlaceholder')} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('role')}</label>
                    <select value={signupForm.role} onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-[#22A7F0] outline-none text-sm bg-white">
                      <option value="Teacher">{t('roleTeacher')}</option>
                      <option value="Admin">{t('roleAdmin')}</option>
                    </select>
                  </div>
                </div>
                {signupError && <div className="text-xs text-rose-600 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">{signupError}</div>}
                <button type="submit" className="w-full py-3 bg-[#1B365D] hover:bg-[#122645] text-white font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-2"><UserPlus className="w-4 h-4" /><span>{t('createAndEnter')}</span></button>
              </form>
            )}
          </div>
        </div>
        {sqlModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#122645]/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-lg text-[#1B365D] flex items-center gap-2"><Database className="w-5 h-5 text-[#39B54A]" /><span>Supabase Table Setup</span></h3>
                <button onClick={() => setSqlModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 space-y-4">
                <pre className="bg-[#0f1f38] text-emerald-300 text-xs p-4 rounded-xl overflow-x-auto leading-relaxed select-all">{SUPABASE_SETUP_SQL}</pre>
                <div className="flex flex-wrap justify-end gap-2 pt-2">
                  <button type="button" onClick={async () => { await navigator.clipboard.writeText(SUPABASE_SETUP_SQL); showToast('SQL copied!', 'success'); }} className="px-4 py-2.5 rounded-xl bg-[#22A7F0] hover:bg-[#1991d4] text-white text-xs font-bold flex items-center gap-1.5"><Copy className="w-4 h-4" /> Copy SQL</button>
                  <button type="button" onClick={() => { setSqlModalOpen(false); initDatabase(); }} className="px-4 py-2.5 rounded-xl bg-[#39B54A] hover:bg-[#2f9c3e] text-white text-xs font-bold flex items-center gap-1.5"><RefreshCw className="w-4 h-4" /> Reconnect</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: t('navDashboard'), mob: t('mobHome'), icon: LayoutDashboard },
    { id: 'inventory', label: t('navInventory'), mob: t('mobStock'), icon: Package },
    { id: 'checkouts', label: t('navCheckouts'), mob: t('mobOut'), icon: ArrowLeftRight, badge: stats.activeCheckouts.length },
    { id: 'sessions', label: t('navSessions'), mob: t('mobPrep'), icon: ClipboardList },
    { id: 'organization', label: t('navOrganization'), mob: t('mobSetup'), icon: FolderKanban },
    { id: 'teachers', label: t('navTeachers'), mob: t('mobStaff'), icon: Users }
  ];

  const teacherInitials = (currentTeacher.name || 'AD').split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC] text-slate-800">
      <aside className="hidden md:flex md:flex-col w-68 lg:w-72 bg-[#1B365D] text-slate-200 shrink-0 h-screen sticky top-0 shadow-xl">
        <div className="p-4 flex items-center gap-3 border-b border-white/10 bg-[#122645]/60">
          <div className="min-w-0 flex-1">
            <h1 className="text-white font-extrabold text-sm leading-tight truncate">{t('shortBrandTitle')}</h1>
            <p className="text-[11px] text-[#22A7F0] font-bold tracking-wide">EduVault</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button key={item.id} onClick={() => setCurrentTab(item.id)} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition ${active ? 'font-bold bg-[#22A7F0] text-white shadow-sm' : 'font-semibold text-slate-200 hover:bg-white/10 hover:text-white'}`}>
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {item.badge > 0 && <span className="ms-auto text-xs bg-[#F7941D] text-white font-bold px-2 py-0.5 rounded-full">{item.badge}</span>}
              </button>
            );
          })}
        </nav>
        <div className="px-3 pb-3">
          <button onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))} className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-bold flex items-center justify-center gap-2 transition">
            <Globe className="w-3.5 h-3.5 text-[#22A7F0]" /><span>{t('switchLangText')}</span>
          </button>
        </div>
        <div className="p-4 border-t border-white/10 bg-[#122645]/70">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#22A7F0]/20 text-[#22A7F0] border border-[#22A7F0]/40 flex items-center justify-center font-bold text-sm shrink-0">{teacherInitials}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">{currentTeacher.name}</p>
              <p className="text-xs text-slate-300 truncate">{currentTeacher.role} • {currentTeacher.department}</p>
            </div>
          </div>
          <button onClick={() => setCurrentTeacher(null)} className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition"><LogOut className="w-3.5 h-3.5" /><span>{t('signOut')}</span></button>
        </div>
      </aside>

      <header className="md:hidden bg-[#1B365D] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="min-w-0">
          <span className="font-extrabold text-sm block truncate">{t('shortBrandTitle')}</span>
          <span className="text-[10px] text-[#22A7F0] font-bold block -mt-0.5">EduVault</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))} className="px-2.5 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold text-white border border-white/15">{t('switchLangText')}</button>
          <button onClick={() => openMaterialModal()} className="p-2 bg-[#F7941D] rounded-lg text-white"><Camera className="w-4 h-4" /></button>
          <button onClick={() => setCurrentTeacher(null)} className="p-2 bg-white/10 rounded-lg text-slate-200"><LogOut className="w-4 h-4" /></button>
        </div>
      </header>

      <main className="flex-1 min-w-0 pb-24 md:pb-10">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
          {currentTab === 'dashboard' && (
            <section className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#1B365D]">{t('dashboardTitle')}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">{t('dashboardSubtitle')}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => openMaterialModal()} className="px-4 py-2.5 bg-[#1B365D] hover:bg-[#122645] text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2"><Camera className="w-4 h-4 text-[#22A7F0]" /><span>{t('addMaterialCamera')}</span></button>
                  <button onClick={() => openCheckoutModal()} className="px-4 py-2.5 bg-[#F7941D] hover:bg-[#df8112] text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2"><ArrowUpRight className="w-4 h-4" /><span>{t('checkOutItem')}</span></button>
                  <button onClick={() => openSessionModal()} className="px-4 py-2.5 bg-white hover:bg-slate-50 text-[#1B365D] border border-slate-200 text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2"><CalendarPlus className="w-4 h-4 text-[#22A7F0]" /><span>{t('planSessionList')}</span></button>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1 bg-[#1B365D]" />
                  <div className="flex items-center justify-between mb-3"><span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('statTotalMaterials')}</span><div className="w-9 h-9 rounded-xl bg-[#1B365D]/10 text-[#1B365D] flex items-center justify-center"><Package className="w-5 h-5" /></div></div>
                  <p className="text-3xl font-extrabold text-[#1B365D]">{materials.length}</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.totalUnits} {t('totalUnitsLabel')}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1 bg-[#39B54A]" />
                  <div className="flex items-center justify-between mb-3"><span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('statAvailableUnits')}</span><div className="w-9 h-9 rounded-xl bg-[#39B54A]/15 text-[#39B54A] flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></div></div>
                  <p className="text-3xl font-extrabold text-[#39B54A]">{stats.availUnits}</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.lowStock.length} {t('lowStockItems')}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1 bg-[#F7941D]" />
                  <div className="flex items-center justify-between mb-3"><span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('statCheckedOut')}</span><div className="w-9 h-9 rounded-xl bg-[#F7941D]/15 text-[#F7941D] flex items-center justify-center"><UserCheck className="w-5 h-5" /></div></div>
                  <p className="text-3xl font-extrabold text-[#F7941D]">{stats.activeCheckouts.length}</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.overdue.length > 0 ? `${stats.overdue.length} ${t('overdueAlerts')}` : `${stats.activeCheckouts.length} ${t('activeAssignments')}`}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-1 bg-[#22A7F0]" />
                  <div className="flex items-center justify-between mb-3"><span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t('statUpcomingSessions')}</span><div className="w-9 h-9 rounded-xl bg-[#22A7F0]/15 text-[#22A7F0] flex items-center justify-center"><CalendarClock className="w-5 h-5" /></div></div>
                  <p className="text-3xl font-extrabold text-[#22A7F0]">{stats.upcomingSessions}</p>
                  <p className="text-xs text-slate-500 mt-1">{t('prepListsActive')}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-[#1B365D] flex items-center gap-2"><Activity className="w-4 h-4 text-[#22A7F0]" /><span>{t('recentActivity')}</span></h3>
                    <button onClick={() => setCurrentTab('checkouts')} className="text-xs font-bold text-[#22A7F0] hover:text-[#1B365D] transition">{t('viewAllCheckouts')}</button>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                    {logs.length === 0 ? <div className="p-8 text-center text-sm text-slate-400">{t('noRecentActivity')}</div> : logs.slice(0, 12).map((log) => (
                      <div key={log.id} className="px-5 py-3.5 flex items-center gap-3.5 hover:bg-slate-50 transition">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${log.type === 'return' ? 'bg-[#39B54A]/15 text-[#39B54A]' : 'bg-[#F7941D]/15 text-[#F7941D]'}`}>{log.type === 'return' ? <CornerDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}</div>
                        <div className="min-w-0 flex-1"><p className="text-sm text-slate-800 font-semibold">{log.message}</p><p className="text-xs text-slate-400 mt-0.5">{new Date(log.timestamp).toLocaleString()}</p></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100"><h3 className="font-bold text-[#1B365D] flex items-center gap-2"><PieChart className="w-4 h-4 text-[#39B54A]" /><span>{t('inventoryByCategory')}</span></h3></div>
                  <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
                    {categories.map((cat) => {
                      const count = materials.filter((m) => m.category === cat.name).length;
                      const pct = materials.length ? Math.round((count / materials.length) * 100) : 0;
                      const badgeCls = COLOR_CLASSES[cat.color] || COLOR_CLASSES.navy;
                      return (
                        <div key={cat.id} className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs"><span className="font-bold text-slate-700 flex items-center gap-1.5"><span>{cat.emoji || '📦'}</span><span>{getCategoryDisplayName(cat.name)}</span></span><span className={`px-2 py-0.5 rounded-full border font-bold ${badgeCls}`}>{count}</span></div>
                          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#22A7F0] rounded-full" style={{ width: `${pct}%` }} /></div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}

          {currentTab === 'inventory' && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h2 className="text-2xl font-extrabold text-[#1B365D]">{t('navInventory')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('inventorySubtitle')}</p></div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => seedSampleData(true)} className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-[#1B365D] border border-slate-200 text-xs font-bold rounded-xl transition flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-[#39B54A]" /><span>{t('seedSampleData')}</span></button>
                  <button onClick={() => openMaterialModal()} className="px-4 py-2.5 bg-[#1B365D] hover:bg-[#122645] text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2"><Camera className="w-4 h-4 text-[#22A7F0]" /><span>{t('addMaterial')}</span></button>
                </div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="relative"><Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2" /><input type="text" value={invSearch} onChange={(e) => setInvSearch(e.target.value)} placeholder={t('searchPlaceholder')} className="w-full ps-10 pe-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-[#22A7F0] outline-none" /></div>
                <select value={invCatFilter} onChange={(e) => setInvCatFilter(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="all">{t('allCategories')}</option>{categories.map((c) => <option key={c.id} value={c.name}>{c.emoji || '📦'} {getCategoryDisplayName(c.name)}</option>)}</select>
                <select value={invClosetFilter} onChange={(e) => setInvClosetFilter(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="all">{t('allClosets')}</option>{closets.map((cl) => <option key={cl.id} value={cl.name}>{cl.name}</option>)}</select>
                <select value={invStatusFilter} onChange={(e) => setInvStatusFilter(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="all">{t('filterAllAvail')}</option><option value="available">{t('filterAvailable')}</option><option value="low">{t('filterLowStock')}</option><option value="out">{t('filterOutOfStock')}</option></select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredMaterials.length === 0 ? (
                  <div className="col-span-full bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"><PackageOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" /><p className="font-bold text-slate-700">{t('noMaterialsMatch')}</p><p className="text-xs text-slate-500 mt-1">{t('noMaterialsHint')}</p></div>
                ) : filteredMaterials.map((m) => {
                  const catObj = categories.find((c) => c.name === m.category) || { emoji: '📦', color: 'navy' };
                  const catBadge = COLOR_CLASSES[catObj.color] || COLOR_CLASSES.navy;
                  const avail = Number(m.availableQty) || 0;
                  const total = Number(m.totalQty) || 1;
                  const stockColor = avail === 0 ? 'text-rose-700 bg-rose-50 border-rose-200' : avail <= 2 ? 'text-[#b36205] bg-[#F7941D]/15 border-[#F7941D]/30' : 'text-[#237a2f] bg-[#39B54A]/15 border-[#39B54A]/30';
                  return (
                    <div key={m.id} className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition overflow-hidden flex flex-col">
                      <div className="relative">
                        {m.photo ? <img src={m.photo} alt={m.name} className="w-full h-40 object-cover" /> : <div className="w-full h-40 bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center text-slate-400"><span className="text-4xl mb-1">{catObj.emoji || '📦'}</span><span className="text-[11px] font-medium">{t('noPhoto')}</span></div>}
                        <span className={`absolute top-2.5 start-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-sm bg-white/95 ${catBadge}`}>{catObj.emoji || '📦'} {getCategoryDisplayName(m.category)}</span>
                        <span className={`absolute top-2.5 end-2.5 px-2 py-0.5 rounded-lg text-[11px] font-bold shadow-sm ${m.condition === 'Needs Repair' ? 'bg-rose-100 text-rose-700' : 'bg-white/90 text-[#1B365D]'}`}>{getConditionLabel(m.condition || 'Good')}</span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-bold text-[#1B365D] text-base leading-snug line-clamp-2">{m.name}</h3>
                        {m.specs && <p className="text-xs text-slate-500 mt-1 line-clamp-1">{m.specs}</p>}
                        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5"><DoorClosed className="w-3.5 h-3.5 text-[#39B54A] shrink-0" /><span className="truncate font-semibold">{m.closet || '—'}</span></div>
                          {m.shelf && <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#22A7F0] shrink-0" /><span className="truncate text-slate-500">{m.shelf}</span></div>}
                        </div>
                        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 mt-4">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${stockColor}`}>{avail} / {total} {t('availShort')}</span>
                          <div className="flex items-center gap-1">
                            <button onClick={() => openCheckoutModal(m.id)} disabled={avail === 0} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${avail === 0 ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-[#F7941D]/15 text-[#b36205] hover:bg-[#F7941D] hover:text-white'}`}>{t('checkOutBtn')}</button>
                            <button onClick={() => openMaterialModal(m)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#1B365D]"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmState({ title: t('confirm'), message: `Delete "${m.name}"?`, onConfirm: () => { dbDelete('materials', m.id); showToast('Deleted.', 'success'); } })} className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {currentTab === 'checkouts' && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h2 className="text-2xl font-extrabold text-[#1B365D]">{t('navCheckouts')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('checkoutsSubtitle')}</p></div>
                <button onClick={() => openCheckoutModal()} className="px-4 py-2.5 bg-[#F7941D] hover:bg-[#df8112] text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2 self-start"><ArrowUpRight className="w-4 h-4" /><span>{t('newCheckout')}</span></button>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-wrap gap-3 items-center">
                <select value={coTeacherFilter} onChange={(e) => setCoTeacherFilter(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="all">{t('allTeachers')}</option>{teachers.map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}</select>
                <select value={coStatusFilter} onChange={(e) => setCoStatusFilter(e.target.value)} className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="active">{t('statusActiveCheckouts')}</option><option value="overdue">{t('statusOverdueOnly')}</option><option value="returned">{t('statusReturnedHistory')}</option></select>
              </div>
              <div className="space-y-3">
                {filteredCheckouts.length === 0 ? <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500 text-sm">{t('noCheckoutsFound')}</div> : filteredCheckouts.map((c) => {
                  const isOverdue = c.status === 'active' && c.dueDate && c.dueDate < todayStr;
                  return (
                    <div key={c.id} className={`bg-white p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row sm:items-center gap-4 ${isOverdue ? 'border-[#F7941D] bg-[#F7941D]/5' : 'border-[#E2E8F0]'}`}>
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        {c.materialPhoto ? <img src={c.materialPhoto} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-200" /> : <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0"><Package className="w-6 h-6" /></div>}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2"><h4 className="font-bold text-[#1B365D] truncate">{c.materialName}</h4><span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#22A7F0]/15 text-[#0d74ad]">× {c.qty}</span>{isOverdue && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-700">{t('overdueBadge')}</span>}{c.status === 'returned' && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#39B54A]/15 text-[#237a2f]">{t('returnedBadge')}</span>}</div>
                          <p className="text-sm text-slate-600 mt-0.5">{t('heldBy')} <span className="font-bold text-[#1B365D]">{c.teacherName}</span> • {c.purpose || ''}</p>
                          <p className="text-xs text-slate-400 mt-1">{t('outLabel')}: {new Date(c.checkoutDate).toLocaleDateString()} • {t('dueLabel')}: <span className={isOverdue ? 'text-rose-600 font-bold' : ''}>{c.dueDate || '—'}</span></p>
                        </div>
                      </div>
                      {c.status === 'active' && <button onClick={() => handleReturnItem(c)} className="px-4 py-2 bg-[#39B54A] hover:bg-[#2f9c3e] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5 shrink-0"><CheckCircle2 className="w-4 h-4" /><span>{t('markReturned')}</span></button>}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {currentTab === 'sessions' && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h2 className="text-2xl font-extrabold text-[#1B365D]">{t('navSessions')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('sessionsSubtitle')}</p></div>
                <button onClick={() => openSessionModal()} className="px-4 py-2.5 bg-[#1B365D] hover:bg-[#122645] text-white text-sm font-bold rounded-xl shadow-sm transition flex items-center gap-2 self-start"><Plus className="w-4 h-4 text-[#22A7F0]" /><span>{t('createSessionList')}</span></button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {sessions.length === 0 ? <div className="col-span-full bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center"><ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" /><p className="font-bold text-slate-700">{t('noSessionsYet')}</p></div> : sessions.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap"><h3 className="font-extrabold text-[#1B365D] text-lg">{s.title}</h3><span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${s.status === 'checked_out' ? 'bg-[#F7941D]/15 text-[#b36205]' : s.status === 'completed' ? 'bg-[#39B54A]/15 text-[#237a2f]' : 'bg-[#22A7F0]/15 text-[#0d74ad]'}`}>{s.status === 'checked_out' ? t('statusCheckedOut') : s.status === 'completed' ? t('statusCompleted') : t('statusPlanned')}</span></div>
                        <p className="text-xs text-slate-500 mt-1">📅 {s.date} • 👤 {s.teacherName}</p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => setPrintSession(s)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"><Printer className="w-4 h-4" /></button>
                        <button onClick={() => openSessionModal(s)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => setConfirmState({ title: t('confirm'), message: 'Delete session?', onConfirm: () => dbDelete('sessions', s.id) })} className="p-1.5 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="flex-1 bg-slate-50/70 rounded-xl p-3 border border-slate-100 mb-4">
                      {(s.items || []).map((item, idx) => {
                        const mat = materials.find((m) => m.id === item.materialId);
                        const avail = mat ? Number(mat.availableQty) || 0 : 0;
                        const inStock = s.status !== 'planned' || avail >= item.qty;
                        return (
                          <div key={`${item.materialId}-${idx}`} className="flex items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0 text-sm">
                            <label className="flex items-center gap-2.5 cursor-pointer min-w-0 flex-1">
                              <input type="checkbox" checked={!!item.packed} onChange={() => toggleSessionItemPacked(s, idx)} className="w-4 h-4 rounded accent-[#39B54A]" />
                              <div className="min-w-0"><p className={`font-semibold text-slate-800 truncate ${item.packed ? 'line-through text-slate-400' : ''}`}>{item.materialName} <span className="font-extrabold text-[#22A7F0]">×{item.qty}</span></p><p className="text-[11px] text-slate-400 truncate">📍 {mat?.closet || '—'}</p></div>
                            </label>
                            {s.status === 'planned' && <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${inStock ? 'bg-[#39B54A]/15 text-[#237a2f]' : 'bg-[#F7941D]/15 text-[#b36205]'}`}>{inStock ? t('inStock') : `${t('shortStock')} (${avail})`}</span>}
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {s.status === 'planned' ? <button onClick={() => checkoutAllForSession(s)} className="flex-1 py-2.5 px-4 bg-[#1B365D] hover:bg-[#122645] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"><CheckSquare className="w-4 h-4 text-[#22A7F0]" /><span>{t('bulkCheckoutAll')}</span></button> : s.status === 'checked_out' ? <button onClick={() => returnSessionMaterials(s)} className="flex-1 py-2.5 px-4 bg-[#39B54A] hover:bg-[#2f9c3e] text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1.5"><CornerDownLeft className="w-4 h-4" /><span>{t('bulkReturnAll')}</span></button> : <span className="text-xs text-[#39B54A] font-bold flex items-center gap-1"><CheckCircle className="w-4 h-4" /><span>{t('allReturnedMsg')}</span></span>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {currentTab === 'organization' && (
            <section className="space-y-6">
              <div><h2 className="text-2xl font-extrabold text-[#1B365D]">{t('navOrganization')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('orgSubtitle')}</p></div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100"><h3 className="font-bold text-[#1B365D] flex items-center gap-2"><Tags className="w-4 h-4 text-[#22A7F0]" /><span>{t('materialCategories')}</span></h3></div>
                  <form onSubmit={async (e) => { e.preventDefault(); if (!newCat.name.trim()) return; await dbAdd('categories', { name: newCat.name.trim(), nameAr: newCat.nameAr.trim() || newCat.name.trim(), emoji: newCat.emoji.trim() || '📦', color: newCat.color, createdAt: Date.now() }); setNewCat({ emoji: '📦', name: '', nameAr: '', color: 'navy' }); showToast('Category added!', 'success'); }} className="p-4 bg-slate-50 border-b border-slate-100 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input type="text" value={newCat.emoji} onChange={(e) => setNewCat({ ...newCat, emoji: e.target.value })} maxLength={4} className="w-14 text-center px-2 py-2 rounded-xl border border-slate-200 text-sm bg-white" />
                      <input type="text" required value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder={t('catEnPlaceholder')} className="flex-1 min-w-[130px] px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" />
                      <input type="text" value={newCat.nameAr} onChange={(e) => setNewCat({ ...newCat, nameAr: e.target.value })} placeholder={t('catArPlaceholder')} className="flex-1 min-w-[130px] px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" />
                    </div>
                    <div className="flex gap-2">
                      <select value={newCat.color} onChange={(e) => setNewCat({ ...newCat, color: e.target.value })} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"><option value="navy">Navy Blue</option><option value="sky">Sky Blue</option><option value="green">Vibrant Green</option><option value="orange">Warm Orange</option><option value="violet">Violet</option><option value="rose">Rose</option></select>
                      <button type="submit" className="px-5 py-2 bg-[#1B365D] text-white text-sm font-bold rounded-xl">{t('addBtn')}</button>
                    </div>
                  </form>
                  <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                    {categories.map((c) => (
                      <div key={c.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50">
                        <span className={`px-2.5 py-1 rounded-xl border text-xs font-bold ${COLOR_CLASSES[c.color] || COLOR_CLASSES.navy}`}>{c.emoji || '📦'} {getCategoryDisplayName(c.name)}</span>
                        <button onClick={() => setConfirmState({ title: t('confirm'), message: `Delete "${c.name}"?`, onConfirm: () => dbDelete('categories', c.id) })} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                  <div className="p-5 border-b border-slate-100"><h3 className="font-bold text-[#1B365D] flex items-center gap-2"><DoorClosed className="w-4 h-4 text-[#39B54A]" /><span>{t('closetsStorage')}</span></h3></div>
                  <form onSubmit={async (e) => { e.preventDefault(); if (!newCloset.name.trim()) return; await dbAdd('closets', { name: newCloset.name.trim(), description: newCloset.description.trim(), createdAt: Date.now() }); setNewCloset({ name: '', description: '' }); showToast('Closet added!', 'success'); }} className="p-4 bg-slate-50 border-b border-slate-100 flex flex-wrap gap-2">
                    <input type="text" required value={newCloset.name} onChange={(e) => setNewCloset({ ...newCloset, name: e.target.value })} placeholder={t('closetNamePlaceholder')} className="flex-1 min-w-[150px] px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" />
                    <input type="text" value={newCloset.description} onChange={(e) => setNewCloset({ ...newCloset, description: e.target.value })} placeholder={t('closetDescPlaceholder')} className="flex-1 min-w-[130px] px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" />
                    <button type="submit" className="px-5 py-2 bg-[#39B54A] text-white text-sm font-bold rounded-xl">{t('addBtn')}</button>
                  </form>
                  <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                    {closets.map((cl) => (
                      <div key={cl.id} className="px-5 py-3.5 hover:bg-slate-50 flex items-center justify-between">
                        <div><p className="font-bold text-sm text-[#1B365D]">{cl.name}</p><p className="text-xs text-slate-400">{cl.description || ''}</p></div>
                        <button onClick={() => setConfirmState({ title: t('confirm'), message: `Delete "${cl.name}"?`, onConfirm: () => dbDelete('closets', cl.id) })} className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {currentTab === 'teachers' && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h2 className="text-2xl font-extrabold text-[#1B365D]">{t('teachersDirectory')}</h2><p className="text-sm text-slate-500 mt-0.5">{t('teachersSubtitle')}</p></div>
                <button onClick={() => setTeacherModalOpen(true)} className="px-4 py-2.5 bg-[#1B365D] text-white text-sm font-bold rounded-xl shadow-sm flex items-center gap-2 self-start"><UserPlus className="w-4 h-4 text-[#22A7F0]" /><span>{t('addTeacherProfile')}</span></button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {teachers.map((tr) => {
                  const activeItems = checkouts.filter((c) => c.teacherId === tr.id && c.status === 'active');
                  const initials = (tr.name || 'T').split(' ').map((w) => w[0]).join('').substring(0, 2).toUpperCase();
                  return (
                    <div key={tr.id} className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-5 flex flex-col">
                      <div className="flex items-center gap-3.5 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#1B365D] text-white font-bold flex items-center justify-center text-base shrink-0">{initials}</div>
                        <div className="min-w-0 flex-1"><h4 className="font-bold text-[#1B365D] truncate">{tr.name}</h4><p className="text-xs text-slate-500 truncate">{tr.email}</p></div>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 flex-1">
                        <p className="text-xs font-bold text-slate-600 mb-2 flex items-center justify-between"><span>{t('currentlyCheckedOut')}</span><span className="px-2 py-0.5 rounded-full bg-[#F7941D]/15 text-[#b36205] font-bold">{activeItems.length}</span></p>
                        {activeItems.length === 0 ? <p className="text-xs text-slate-400">{t('noItemsHeld')}</p> : <ul className="space-y-1.5 text-xs text-slate-700">{activeItems.map((a) => <li key={a.id} className="flex justify-between gap-2"><span className="truncate">• {a.materialName}</span><span className="font-bold shrink-0 text-[#1B365D]">×{a.qty}</span></li>)}</ul>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 flex justify-around py-2 px-1 shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          return <button key={item.id} onClick={() => setCurrentTab(item.id)} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] ${active ? 'font-extrabold text-[#1B365D]' : 'font-semibold text-slate-500'}`}><Icon className="w-5 h-5" /><span>{item.mob}</span></button>;
        })}
      </nav>

      {materialModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-lg text-[#1B365D] flex items-center gap-2">{materialForm.id ? <Pencil className="w-5 h-5 text-[#22A7F0]" /> : <PackagePlus className="w-5 h-5 text-[#22A7F0]" />}<span>{materialForm.id ? t('editMaterial') : t('addMaterial')}</span></h3>
              <button onClick={() => { stopLiveCamera(); setMaterialModalOpen(false); }} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveMaterial} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">{t('componentPhoto')}</label>
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  <div className="w-full sm:w-44 h-36 bg-slate-200 rounded-xl overflow-hidden relative flex items-center justify-center shrink-0 border border-slate-300">
                    {cameraActive ? <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" /> : materialForm.photo ? <img src={materialForm.photo} alt="Preview" className="w-full h-full object-cover" /> : <div className="text-center p-3 text-slate-400"><ImageIcon className="w-8 h-8 mx-auto mb-1" /><span className="text-xs">{t('noPhotoYet')}</span></div>}
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap gap-2">
                      {!cameraActive ? <button type="button" onClick={startLiveCamera} className="px-3.5 py-2 bg-[#1B365D] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"><Camera className="w-4 h-4 text-[#22A7F0]" /><span>{t('openLiveCamera')}</span></button> : <><button type="button" onClick={captureSnapshot} className="px-3.5 py-2 bg-[#39B54A] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"><Aperture className="w-4 h-4" /><span>{t('takeSnapshot')}</span></button><button type="button" onClick={stopLiveCamera} className="px-3 py-2 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">{t('cancelCamera')}</button></>}
                      <label className="px-3.5 py-2 bg-white text-slate-700 border border-slate-300 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"><Upload className="w-4 h-4 text-[#22A7F0]" /><span>{t('uploadPhoto')}</span><input type="file" accept="image/*" capture="environment" onChange={handleMaterialPhotoFile} className="hidden" /></label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2"><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('componentName')}</label><input type="text" required value={materialForm.name} onChange={(e) => setMaterialForm({ ...materialForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('categoryLabel')}</label><select required value={materialForm.category} onChange={(e) => setMaterialForm({ ...materialForm, category: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{categories.map((c) => <option key={c.id} value={c.name}>{c.emoji || '📦'} {getCategoryDisplayName(c.name)}</option>)}</select></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('closetLabel')}</label><select required value={materialForm.closet} onChange={(e) => setMaterialForm({ ...materialForm, closet: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{closets.map((cl) => <option key={cl.id} value={cl.name}>{cl.name}</option>)}</select></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('shelfLabel')}</label><input type="text" value={materialForm.shelf} onChange={(e) => setMaterialForm({ ...materialForm, shelf: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('totalQty')}</label><input type="number" required min={1} value={materialForm.totalQty} onChange={(e) => setMaterialForm({ ...materialForm, totalQty: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                  <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('conditionLabel')}</label><select value={materialForm.condition} onChange={(e) => setMaterialForm({ ...materialForm, condition: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"><option value="Excellent">{t('condExcellent')}</option><option value="Good">{t('condGood')}</option><option value="Fair">{t('condFair')}</option><option value="Needs Repair">{t('condRepair')}</option></select></div>
                </div>
                <div className="sm:col-span-2"><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('specsLabel')}</label><input type="text" value={materialForm.specs} onChange={(e) => setMaterialForm({ ...materialForm, specs: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div className="sm:col-span-2"><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('notesLabel')}</label><textarea rows={2} value={materialForm.notes} onChange={(e) => setMaterialForm({ ...materialForm, notes: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => { stopLiveCamera(); setMaterialModalOpen(false); }} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1B365D] text-white text-sm font-bold">{t('saveMaterial')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {checkoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-lg text-[#1B365D] flex items-center gap-2"><ArrowUpRight className="w-5 h-5 text-[#F7941D]" /><span>{t('checkOutMaterial')}</span></h3>
              <button onClick={() => setCheckoutModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCheckoutSubmit} className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('selectMaterial')}</label><select required value={checkoutForm.materialId} onChange={(e) => setCheckoutForm({ ...checkoutForm, materialId: e.target.value, qty: 1 })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{materials.filter((m) => (Number(m.availableQty) || 0) > 0).map((m) => <option key={m.id} value={m.id}>{m.name} ({m.availableQty})</option>)}</select></div>
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('assignTeacher')}</label><select required value={checkoutForm.teacherId} onChange={(e) => setCheckoutForm({ ...checkoutForm, teacherId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{teachers.map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('quantity')}</label><input type="number" required min={1} max={selectedCoMat?.availableQty || 1} value={checkoutForm.qty} onChange={(e) => setCheckoutForm({ ...checkoutForm, qty: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('expectedReturn')}</label><input type="date" required value={checkoutForm.dueDate} onChange={(e) => setCheckoutForm({ ...checkoutForm, dueDate: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              </div>
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('sessionPurpose')}</label><input type="text" value={checkoutForm.purpose} onChange={(e) => setCheckoutForm({ ...checkoutForm, purpose: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setCheckoutModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F7941D] text-white text-sm font-bold">{t('confirmCheckout')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {sessionModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-8 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-lg text-[#1B365D] flex items-center gap-2"><ClipboardList className="w-5 h-5 text-[#22A7F0]" /><span>{sessionForm.id ? t('editSessionList') : t('planSessionList')}</span></h3>
              <button onClick={() => setSessionModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveSession} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2"><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('sessionTitle')}</label><input type="text" required value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('sessionDate')}</label><input type="date" required value={sessionForm.date} onChange={(e) => setSessionForm({ ...sessionForm, date: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('assignedTeacher')}</label><select required value={sessionForm.teacherId} onChange={(e) => setSessionForm({ ...sessionForm, teacherId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white">{teachers.map((tr) => <option key={tr.id} value={tr.id}>{tr.name}</option>)}</select></div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">{t('neededMaterials')}</label>
                <div className="flex flex-wrap gap-2">
                  <select value={sessAddMatId} onChange={(e) => setSessAddMatId(e.target.value)} className="flex-1 min-w-[180px] px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">{materials.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.availableQty})</option>)}</select>
                  <input type="number" min={1} value={sessAddMatQty} onChange={(e) => setSessAddMatQty(e.target.value)} className="w-20 px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white" />
                  <button type="button" onClick={addDraftSessionItem} className="px-4 py-2 bg-[#22A7F0] text-white text-xs font-bold rounded-xl">{t('addItemBtn')}</button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {sessionForm.items.map((it, idx) => (
                    <div key={`${it.materialId}-${idx}`} className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200 text-sm">
                      <span className="font-semibold text-[#1B365D]">{it.materialName} <span className="text-[#22A7F0] font-extrabold">× {it.qty}</span></span>
                      <button type="button" onClick={() => setSessionForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))} className="text-rose-500 text-xs font-bold">{t('removeBtn')}</button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setSessionModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1B365D] text-white text-sm font-bold">{t('saveSessionList')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {teacherModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-lg text-[#1B365D]">{t('addTeacherProfile')}</h3>
              <button onClick={() => setTeacherModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={async (e) => { e.preventDefault(); await dbAdd('teachers', { name: teacherForm.name.trim(), email: teacherForm.email.trim().toLowerCase(), password: teacherForm.password, department: teacherForm.department.trim(), role: teacherForm.role, createdAt: Date.now() }); setTeacherForm({ name: '', email: '', password: '1234', department: '', role: 'Teacher' }); setTeacherModalOpen(false); showToast('Teacher added!', 'success'); }} className="p-6 space-y-4">
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('fullName')}</label><input type="text" required value={teacherForm.name} onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('emailAddress')}</label><input type="email" required value={teacherForm.email} onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('password')}</label><input type="password" required minLength={4} value={teacherForm.password} onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('department')}</label><input type="text" required value={teacherForm.department} onChange={(e) => setTeacherForm({ ...teacherForm, department: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" /></div>
                <div><label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">{t('role')}</label><select value={teacherForm.role} onChange={(e) => setTeacherForm({ ...teacherForm, role: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"><option value="Teacher">{t('roleTeacher')}</option><option value="Admin">{t('roleAdmin')}</option></select></div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setTeacherModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">{t('cancel')}</button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1B365D] text-white text-sm font-bold">{t('saveTeacher')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {printSession && (
        <div className="fixed inset-0 z-50 bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 no-print">
              <h3 className="font-bold text-[#1B365D]">{t('sessionPackingChecklist')}</h3>
              <div className="flex gap-2">
                <button onClick={() => window.print()} className="px-4 py-2 bg-[#1B365D] text-white text-xs font-bold rounded-xl flex items-center gap-1.5"><Printer className="w-4 h-4 text-[#22A7F0]" /><span>{t('printSavePdf')}</span></button>
                <button onClick={() => setPrintSession(null)} className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b-2 border-[#1B365D] pb-4">
                <div><h1 className="text-lg font-extrabold text-[#1B365D]">{t('appName')}</h1><p className="text-xs text-slate-500">{t('sessionPackingChecklist')}</p></div>
                <div className="text-end text-xs text-slate-600"><p className="font-bold text-[#1B365D] text-sm">{printSession.title}</p><p>📅 {printSession.date} • 👤 {printSession.teacherName}</p></div>
              </div>
              <table className="w-full text-start text-sm">
                <thead><tr className="border-b border-slate-300 text-xs uppercase text-slate-500"><th className="py-2 w-10 text-start">{t('printDone')}</th><th className="py-2 text-start">{t('printMaterial')}</th><th className="py-2 text-center">{t('printQty')}</th><th className="py-2 text-start">{t('printLocation')}</th></tr></thead>
                <tbody>
                  {(printSession.items || []).map((item, idx) => {
                    const mat = materials.find((m) => m.id === item.materialId);
                    return <tr key={idx} className="border-b border-slate-200"><td className="py-2.5 pe-3"><input type="checkbox" defaultChecked={item.packed} className="w-4 h-4" /></td><td className="py-2.5 font-bold text-[#1B365D]">{item.materialName}</td><td className="py-2.5 text-center font-extrabold">{item.qty}</td><td className="py-2.5 text-slate-600">{mat?.closet || '—'} {mat?.shelf ? `(${mat.shelf})` : ''}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {confirmState && (
        <div className="fixed inset-0 z-[60] bg-[#122645]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-bold text-lg text-[#1B365D]">{confirmState.title}</h3>
            <p className="text-sm text-slate-600">{confirmState.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setConfirmState(null)} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-bold">{t('cancel')}</button>
              <button onClick={() => { const fn = confirmState.onConfirm; setConfirmState(null); if (fn) fn(); }} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-bold">{t('confirm')}</button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed bottom-20 md:bottom-6 end-4 z-[70] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => <div key={toast.id} className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-semibold ${toast.type === 'error' ? 'bg-rose-600 text-white' : 'bg-[#1B365D] text-white border-s-4 border-[#39B54A]'}`}>{toast.message}</div>)}
      </div>
    </div>
  );
}
