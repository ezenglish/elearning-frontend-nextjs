"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Flashcard } from "@/types/flashcard";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Flashcard>) => void;
  initialData?: Flashcard | null;
};

export default function FlashcardFormModal({ isOpen, onClose, onSave, initialData }: Props) {
  const [mounted, setMounted] = useState(false);
  const [formData, setFormData] = useState<Partial<Flashcard>>({
    term: "",
    definition: "",
    example: "",
    example_translation: "",
    note: "",
    image_url: "",
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        term: "",
        definition: "",
        example: "",
        example_translation: "",
        note: "",
        image_url: "",
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen || !mounted) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const modalContent = (
    <div className="fixed inset-0 z-[100] flex items-center justify-end">
      <div 
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="relative z-10 w-full max-w-md h-full bg-white shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out sm:max-w-lg md:max-w-xl animate-in slide-in-from-right">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <h2 className="text-lg font-semibold text-slate-900">
            {initialData ? "Edit Flashcard" : "Add Flashcard"}
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <form id="flashcard-form" onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="term" className="block text-sm font-medium text-slate-700 mb-1">
                  Term *
                </label>
                <input
                  type="text"
                  id="term"
                  name="term"
                  required
                  value={formData.term || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="definition" className="block text-sm font-medium text-slate-700 mb-1">
                  Definition *
                </label>
                <textarea
                  id="definition"
                  name="definition"
                  required
                  rows={2}
                  value={formData.definition || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>



              <div className="sm:col-span-2">
                <label htmlFor="example" className="block text-sm font-medium text-slate-700 mb-1">
                  Example
                </label>
                <textarea
                  id="example"
                  name="example"
                  rows={2}
                  value={formData.example || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="example_translation" className="block text-sm font-medium text-slate-700 mb-1">
                  Example Translation
                </label>
                <textarea
                  id="example_translation"
                  name="example_translation"
                  rows={2}
                  value={formData.example_translation || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="note" className="block text-sm font-medium text-slate-700 mb-1">
                  Note
                </label>
                <input
                  type="text"
                  id="note"
                  name="note"
                  value={formData.note || ""}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="sm:col-span-2 border-t border-slate-200 pt-4 mt-2">
                <h3 className="text-sm font-medium text-slate-900 mb-4">Media (Mock URLs)</h3>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="image_url" className="block text-sm font-medium text-slate-700 mb-1">
                      Image URL
                    </label>
                    <input
                      type="text"
                      id="image_url"
                      name="image_url"
                      placeholder="https://example.com/image.jpg"
                      value={formData.image_url || ""}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>


                </div>
              </div>

            </div>
          </form>
        </div>
        
        <div className="px-6 py-4 bg-white border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="flashcard-form"
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
