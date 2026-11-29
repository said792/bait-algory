"use client";

import { useState, useEffect } from "react";
import { 
  Plus, 
  Trash2, 
  ChevronLeft, 
  ArrowRight, 
  LayoutGrid,
  FolderTree,
  Pencil,
  Check,
  X
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

interface Subcategory {
  id: string;
  name: string;
  category_id: string;
}

interface Category {
  id: string;
  name: string;
  subcategories?: Subcategory[];
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State لإضافة الفئات
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSubName, setNewSubName] = useState("");
  const [selectedCatId, setSelectedCatId] = useState<string>("");

  // State للتعديل (Main Categories)
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");

  // State للتعديل (Subcategories)
  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editSubName, setEditSubName] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    try {
      // جلب الفئات مع الفرعيات المرتبطة
      const { data: categoriesData } = await supabase
        .from("categories")
        .select("*, subcategories(*)")
        .order("created_at", { ascending: false });
      
      if (categoriesData) {
        setCategories(categoriesData as Category[]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // --- دوال الفئات الرئيسية ---

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const { error } = await supabase.from("categories").insert({ name: newCategoryName });
    if (!error) {
      setNewCategoryName("");
      fetchCategories();
    } else {
      alert("فشل الإضافة");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الفئة وجميع فئاتها الفرعية؟")) return;
    
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) alert("فشل الحذف");
    else fetchCategories();
  };

  const startEditCat = (cat: Category) => {
    setEditingCatId(cat.id);
    setEditCatName(cat.name);
  };

  const saveEditCat = async () => {
    if (!editCatName.trim()) return;
    const { error } = await supabase.from("categories").update({ name: editCatName }).eq("id", editingCatId);
    if (!error) {
      setEditingCatId(null);
      fetchCategories();
    } else {
      alert("فشل التعديل");
    }
  };

  // --- دوال الفئات الفرعية ---

  const handleAddSub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim() || !selectedCatId) return;

    const { error } = await supabase.from("subcategories").insert({
      name: newSubName,
      category_id: selectedCatId,
    });

    if (error) {
      alert("فشل الإضافة: " + error.message);
    } else {
      setNewSubName("");
      fetchCategories();
    }
  };

  const handleDeleteSub = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الفئة الفرعية؟")) return;
    
    const { error } = await supabase.from("subcategories").delete().eq("id", id);
    if (error) alert("فشل الحذف");
    else fetchCategories();
  };

  const startEditSub = (sub: Subcategory) => {
    setEditingSubId(sub.id);
    setEditSubName(sub.name);
  };

  const saveEditSub = async () => {
    if (!editSubName.trim()) return;
    const { error } = await supabase.from("subcategories").update({ name: editSubName }).eq("id", editingSubId);
    if (!error) {
      setEditingSubId(null);
      fetchCategories();
    } else {
      alert("فشل التعديل");
    }
  };

  return (
    <main className="min-h-screen bg-base text-body font-sans pb-12">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 py-8 mb-8 border-b border-line">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-body tracking-wide">
              إدارة <span className="text-accent-500">الفئات</span>
            </h1>
            <p className="text-dim mt-2">تنظيم أقسام النجف والتحف والأدوات المنزلية</p>
          </div>
          
          <a href="/admin" className="flex items-center gap-2 text-dim hover:text-accent-400 transition-colors font-medium px-4 py-2 rounded-lg hover:bg-hover-soft border border-line">
            <ArrowRight size={20} />
            <span>عودة للوحة التحكم</span>
          </a>
        </header>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Left Column: Forms */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Add Main Category */}
            <div className="bg-raised backdrop-blur-md p-6 rounded-2xl border border-line shadow-xl">
              <div className="flex items-center gap-2 mb-4 text-body">
                <div className="p-2 bg-accent/10 text-accent-500 rounded-lg">
                  <LayoutGrid size={20} />
                </div>
                <h3 className="font-bold text-lg">إضافة فئة رئيسية</h3>
              </div>
              
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="مثال: نجف كريستالي"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="w-full bg-raised border border-line rounded-xl px-4 py-3 text-body focus:outline-none focus:border-accent/50 transition-all"
                    required
                  />
                </div>
                <button type="submit" className="w-full bg-gradient-to-r from-accent-600 to-accent-700 hover:from-accent-500 hover:to-accent-700 text-white py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2">
                  <Plus size={18} />
                  إضافة فئة
                </button>
              </form>
            </div>

            {/* Add Subcategory */}
            <div className="bg-raised backdrop-blur-md p-6 rounded-2xl border border-line shadow-xl">
              <div className="flex items-center gap-2 mb-4 text-body">
                <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg">
                  <FolderTree size={20} />
                </div>
                <h3 className="font-bold text-lg">إضافة فئة فرعية</h3>
              </div>
              
              <form onSubmit={handleAddSub} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-dim mb-2">الفئة الأم</label>
                  <select
                    className="w-full bg-raised border border-line rounded-xl px-4 py-3 text-body focus:outline-none focus:border-accent/50 appearance-none cursor-pointer"
                    value={selectedCatId}
                    onChange={(e) => setSelectedCatId(e.target.value)}
                    required
                  >
                    <option value="">-- اختر الفئة --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-dim mb-2">اسم الفئة الفرعية</label>
                  <input
                    type="text"
                    placeholder="مثال: نجف غرفة نوم"
                    value={newSubName}
                    onChange={(e) => setNewSubName(e.target.value)}
                    className="w-full bg-raised border border-line rounded-xl px-4 py-3 text-body focus:outline-none focus:border-accent/50 transition-all"
                    required
                  />
                </div>

                <button type="submit" className="w-full bg-linear-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 text-white py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2">
                  <Plus size={18} />
                  إضافة فرعية
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: List */}
          <div className="lg:col-span-8">
            <div className="bg-raised backdrop-blur-md rounded-2xl border border-line shadow-xl overflow-hidden">
              <div className="p-5 border-b border-line bg-raised/50 flex justify-between items-center">
                <h3 className="font-bold text-lg text-body">سجل الفئات</h3>
                <span className="text-sm text-dim font-medium bg-hover-soft px-3 py-1 rounded-full border border-line">
                  العدد: {categories.length}
                </span>
              </div>
              
              {loading ? (
                <div className="p-12 flex flex-col items-center justify-center text-dim">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mb-3"></div>
                  <span>جاري تحميل البيانات...</span>
                </div>
              ) : categories.length === 0 ? (
                <div className="p-12 text-center text-dim">
                  <FolderTree size={48} className="mx-auto mb-3 text-dim" />
                  <p>لا توجد فئات مضافة بعد.</p>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {categories.map((cat) => (
                    <div key={cat.id} className="group border border-line-soft rounded-xl p-4 hover:border-accent/40 transition-all bg-raised/30">
                      {/* Main Category Header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent-500">
                            <LayoutGrid size={20} />
                          </div>
                          <div className="flex-1">
                            {/* Edit Mode for Main Category */}
                            {editingCatId === cat.id ? (
                              <div className="flex gap-2 items-center">
                                <input
                                  type="text"
                                  value={editCatName}
                                  onChange={(e) => setEditCatName(e.target.value)}
                                  className="bg-raised border border-line rounded-lg px-2 py-1 text-body w-full text-sm focus:outline-none"
                                  autoFocus
                                />
                                <button onClick={saveEditCat} className="text-green-400 hover:text-green-300 p-1"><Check size={18}/></button>
                                <button onClick={() => setEditingCatId(null)} className="text-red-400 hover:text-red-300 p-1"><X size={18}/></button>
                              </div>
                            ) : (
                              <h3 className="font-bold text-lg text-body font-serif">{cat.name}</h3>
                            )}
                            <span className="text-xs text-dim bg-hover-soft px-2 py-0.5 rounded-full w-fit mt-1 block">
                              {cat.subcategories?.length || 0} فئات فرعية
                            </span>
                          </div>
                        </div>
                        
                        {/* Action Buttons for Main Category */}
                        <div className="flex items-center gap-2">
                          {editingCatId !== cat.id && (
                             <button 
                              onClick={() => startEditCat(cat)} 
                              className="text-dim hover:text-blue-400 hover:bg-blue-500/10 p-2 rounded-lg transition-all"
                              title="تعديل"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                          <button 
                            onClick={() => handleDeleteCategory(cat.id)} 
                            className="text-dim hover:text-red-400 hover:bg-red-500/10 p-2 rounded-lg transition-all"
                            title="حذف الفئة"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {/* Subcategories List */}
                      {cat.subcategories && cat.subcategories.length > 0 && (
                        <div className="pr-4 mt-2 space-y-2 border-r-2 border-dashed border-line relative">
                          <div className="absolute -right-[5px] top-2 w-2 h-2 rounded-full bg-dim"></div>
                          
                          {cat.subcategories.map((sub) => (
                            <div key={sub.id} className="flex items-center gap-2 text-sm text-dim py-1.5 hover:bg-hover-soft px-2 rounded-lg transition-colors group/sub">
                              <ChevronLeft size={14} className="text-accent-500/70" />
                              
                              {/* Edit Mode for Subcategory */}
                              {editingSubId === sub.id ? (
                                <div className="flex items-center gap-2 w-full">
                                  <input
                                    type="text"
                                    value={editSubName}
                                    onChange={(e) => setEditSubName(e.target.value)}
                                    className="bg-raised border border-line rounded-lg px-2 py-1 text-body w-full text-xs focus:outline-none"
                                    autoFocus
                                  />
                                  <button onClick={saveEditSub} className="text-green-400 hover:text-green-300 p-1"><Check size={14}/></button>
                                  <button onClick={() => setEditingSubId(null)} className="text-red-400 hover:text-red-300 p-1"><X size={14}/></button>
                                </div>
                              ) : (
                                <span className="w-full">{sub.name}</span>
                              )}
                              
                              {/* Subcategory Actions (Only if not editing) */}
                              {editingSubId !== sub.id && (
                                <div className="flex gap-1 opacity-0 group-hover/sub:opacity-100 transition-opacity">
                                  <button onClick={() => startEditSub(sub)} className="text-dim hover:text-accent-400 p-1"><Pencil size={12} /></button>
                                  <button onClick={() => handleDeleteSub(sub.id)} className="text-dim hover:text-red-400 p-1"><Trash2 size={12} /></button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Empty subcategories state */}
                      {(!cat.subcategories || cat.subcategories.length === 0) && (
                         <p className="text-xs text-dim mt-2 mr-4 italic">لا توجد فئات فرعية ضمن هذه الفئة.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}