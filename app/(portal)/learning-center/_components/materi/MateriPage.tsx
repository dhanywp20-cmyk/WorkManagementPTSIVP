'use client';
import { User, SearchInput, AppDialog } from '../shared';
import { Ikon, IkonTeks } from '@/components/ui/Ikon';
import { MaterialCard } from './KartuMateri';
import { ModalEditMateri } from './ModalEditMateri';
import { useMateriPage } from './useMateriPage';
import { getFolderColor } from '../warna-folder';
import { GridFolderMateri } from './GridFolderMateri';
import { PanelFolderMateri } from './PanelFolderMateri';
import { FormUnggahMateri } from './FormUnggahMateri';
import { DialogNamaFolder } from './DialogNamaFolder';

export function MateriPage({ user, isAdmin, readOnly = false }: { user: User; isAdmin: boolean; readOnly?: boolean }) {
  const {
    search, setSearch, setViewMode, viewMode, tulis, openForm, materials, rootFolderKeys,
    panelOpen, panelCol, selectedFolderNode, filtered, tree, handleDelete, setEditMaterial, rootHasFolders,
    selectedFolderKey, setSelectedFolderKey, setRightExpandedPaths, setRenameFolder, handleDeleteFolder, rightExpandedPaths, toggleRightPath, showForm,
    setShowForm, form, setForm, existingPaths, handleSave, uploading, renameFolder, handleRenameFolder,
    renameFolderSaving, editMaterial, editMaterialSaving, handleEditMaterial, dialog, setDialog,
  } = useMateriPage({ isAdmin, readOnly, user });

  return (
    <div className="flex flex-col overflow-hidden tinggi-materi-lc">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 shrink-0"
        style={{ background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold text-slate-800 tracking-tight"><IkonTeks nama="📚" />Materi Training</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAdmin ? 'Kelola & organisir materi training team' : 'Materi training tersedia untuk dipelajari'}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <SearchInput value={search} onChange={setSearch} placeholder="Cari materi..." />
          <div className="flex rounded-xl border border-slate-200 overflow-hidden bg-white">
            <button onClick={() => setViewMode('folder')}
              className={`px-3 py-1.5 text-xs font-semibold transition-all ${viewMode === 'folder' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
              <IkonTeks nama="📁" />Folder
            </button>
            <button onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 text-xs font-semibold transition-all ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'text-slate-500 hover:bg-slate-50'}`}>
              <IkonTeks nama="📋" />List
            </button>
          </div>
          {tulis && (
            <button onClick={() => openForm()}
              className="tombol-utama flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold  rounded-kontrol shadow-md hover:scale-[1.03] transition-all whitespace-nowrap">
              <span className="text-base leading-none">+</span> Tambah Materi
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5 px-4 sm:px-6 py-2 border-b border-slate-100 text-xs shrink-0 flex-wrap"
        style={{ background: '#f8fafc' }}>
        <span className="text-slate-500"><Ikon nama="📦" ukuran="1em" className="inline-block align-[-0.12em]" /> <strong className="text-slate-700">{materials.length}</strong> materi</span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-500"><Ikon nama="📁" ukuran="1em" className="inline-block align-[-0.12em]" /> <strong className="text-slate-700">{rootFolderKeys.length}</strong> folder</span>
        {panelOpen && panelCol && (
          <>
            <span className="text-slate-400">|</span>
            <span className="text-slate-500">Folder: <strong style={{ color: panelCol.icon }}>{selectedFolderNode!.name}</strong></span>
          </>
        )}
      </div>

      <div className="flex-1 relative overflow-hidden">

        <div className={`h-full overflow-y-auto transition-[padding] duration-300 ${panelOpen ? 'sm:pr-[calc(42%+1px)]' : ''}`}>
          <div className="p-4 sm:p-6">

            {!isAdmin && (
              <div className="mb-5 bg-indigo-50 border border-indigo-200 rounded-2xl px-5 py-3 flex items-center gap-3">
                <span className="text-lg"><Ikon nama="ℹ" ukuran="1em" className="inline-block align-[-0.12em]" /></span>
                <p className="text-sm text-indigo-700">Klik tombol <strong>Buka</strong> untuk mengakses file materi di OneDrive.</p>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="flex justify-center py-16">
                <div className="text-center px-10 py-8 rounded-2xl"
                  style={{ background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(12px)', boxShadow: '0 4px 24px rgba(0,0,0,0.10)' }}>
                  <div className="text-5xl mb-3">{search ? '🔍' : '📭'}</div>
                  <p className="font-semibold text-slate-700">{search ? 'Tidak ada materi yang cocok' : 'Belum ada materi'}</p>
                  {tulis && !search && <p className="text-sm mt-1 text-slate-500">Klik + Tambah Materi untuk mulai</p>}
                </div>
              </div>
            )}

            {filtered.length > 0 && (
              <>
                {viewMode === 'folder' && (
                  <>
                    {tree.materials.length > 0 && (
                      <div className="mb-5">
                        {tree.materials.map(m => (
                          <MaterialCard key={m.id} material={m} isAdmin={tulis}
                            onDelete={tulis ? handleDelete : undefined}
                            onEdit={tulis ? setEditMaterial : undefined} />
                        ))}
                      </div>
                    )}

                    {rootHasFolders && (
                      <>
                        <GridFolderMateri
                          rootFolderKeys={rootFolderKeys} tree={tree} selectedFolderKey={selectedFolderKey}
                          setSelectedFolderKey={setSelectedFolderKey} setRightExpandedPaths={setRightExpandedPaths}
                          tulis={tulis} openForm={openForm} setRenameFolder={setRenameFolder}
                          handleDeleteFolder={handleDeleteFolder}
                        />
                      </>
                    )}
                  </>
                )}

                {viewMode === 'list' && (
                  <div className="space-y-1.5">
                    {filtered.map(m => {
                      const rootKey = m.folder_path ? m.folder_path.split('/')[0] : null;
                      const col = rootKey ? getFolderColor(rootKey) : null;
                      return (
                        <MaterialCard key={m.id} material={m} isAdmin={tulis}
                          onDelete={tulis ? handleDelete : undefined}
                          onEdit={tulis ? setEditMaterial : undefined}
                          colorHex={col?.icon} />
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <PanelFolderMateri
          panelOpen={panelOpen} panelCol={panelCol} selectedFolderNode={selectedFolderNode} tulis={tulis}
          setRenameFolder={setRenameFolder} openForm={openForm} setSelectedFolderKey={setSelectedFolderKey}
          handleDelete={handleDelete} setEditMaterial={setEditMaterial} rightExpandedPaths={rightExpandedPaths}
          toggleRightPath={toggleRightPath}
        />

      </div>

      {tulis && showForm && (
      <FormUnggahMateri
        setShowForm={setShowForm} form={form} setForm={setForm} existingPaths={existingPaths} handleSave={handleSave}
        uploading={uploading}
      />
      )}

      {tulis && renameFolder && (
      <DialogNamaFolder
        setRenameFolder={setRenameFolder} renameFolder={renameFolder} handleRenameFolder={handleRenameFolder}
        renameFolderSaving={renameFolderSaving}
      />
      )}

      {tulis && editMaterial && (
        <ModalEditMateri editMaterial={editMaterial} setEditMaterial={setEditMaterial} existingPaths={existingPaths}
          editMaterialSaving={editMaterialSaving} handleEditMaterial={handleEditMaterial} />
      )}

      {dialog && <AppDialog dialog={dialog} onClose={() => setDialog(null)} />}
    </div>
  );
}
