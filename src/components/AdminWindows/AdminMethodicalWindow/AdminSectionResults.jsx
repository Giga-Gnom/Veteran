import { useEffect, useState } from "react";
import styles from "./AdminSectionResults.module.css";
import common from "./AdminMethodicalCommon.module.css";
import { ErrorMassage } from "../admin_components/ErrorMassage";
import { showAlert, showConfirm } from "../UI/ConfirmModal/ConfirmModel";
import methodicalService from "../../../services/methodicalService";

const AdminSectionResults = ({ sectionId, onChanged }) => {
    const [results, setResults] = useState([]);
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingResult, setEditingResult] = useState(null);
    const [form, setForm] = useState({ title: "", external_url: "", file_name: null, file_path: null, new_file: null, group_id: null });
    const [error, setError] = useState(null);
    const [bulkLoading, setBulkLoading] = useState(false);

    // Фильтр по группам
    const [activeGroupId, setActiveGroupId] = useState("all");

    // Модалка управления группами
    const [showGroupsModal, setShowGroupsModal] = useState(false);
    const [newGroupTitle, setNewGroupTitle] = useState("");

    const showError = (m) => setError(m);
    const clearError = () => setError(null);

    useEffect(() => { loadData(); }, [sectionId]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [resultsData, groupsData] = await Promise.all([
                methodicalService.getResultsBySection(sectionId),
                methodicalService.getResultGroups(sectionId)
            ]);
            setResults(resultsData);
            setGroups(groupsData);
        } catch (e) {
            console.error(e);
            showError("Не удалось загрузить данные");
        } finally {
            setLoading(false);
        }
    };

    // ========== Создание и удаление групп ==========
    const handleAddGroup = async () => {
        if (!newGroupTitle.trim()) return;
        try {
            await methodicalService.addResultGroup({ section_id: sectionId, title: newGroupTitle.trim() });
            setNewGroupTitle("");
            await loadData();
            showAlert("Группа создана");
        } catch (e) {
            console.error(e);
            showError("Ошибка при создании группы");
        }
    };

    const handleDeleteGroup = async (group) => {
        const confirmed = await showConfirm(`Удалить группу "${group.title}"? Все материалы внутри станут "Без группы".`);
        if (!confirmed) return;
        try {
            await methodicalService.deleteResultGroup(group.id);
            await loadData();
            showAlert("Группа удалена");
        } catch (e) {
            console.error(e);
            showError("Ошибка при удалении группы");
        }
    };

    // ========== ПЕРЕМЕЩЕНИЕ ГРУПП ==========
    const handleMoveGroupUp = async (index) => {
        if (index === 0) return;
        const newGroups = [...groups];
        [newGroups[index - 1], newGroups[index]] = [newGroups[index], newGroups[index - 1]];
        setGroups(newGroups);
        try {
            await methodicalService.updateResultGroupOrder(newGroups.map(g => g.id));
        } catch (e) {
            console.error(e);
            showError("Ошибка при сохранении порядка групп");
        }
    };

    const handleMoveGroupDown = async (index) => {
        if (index === groups.length - 1) return;
        const newGroups = [...groups];
        [newGroups[index + 1], newGroups[index]] = [newGroups[index], newGroups[index + 1]];
        setGroups(newGroups);
        try {
            await methodicalService.updateResultGroupOrder(newGroups.map(g => g.id));
        } catch (e) {
            console.error(e);
            showError("Ошибка при сохранении порядка групп");
        }
    };
    // ===========================================

    // ========== Перемещение результатов ==========
    const handleMoveUp = async (index) => {
        if (index === 0) return;
        const newResults = [...results];
        [newResults[index - 1], newResults[index]] = [newResults[index], newResults[index - 1]];
        setResults(newResults);
        try {
            await methodicalService.updateResultOrder(newResults.map(r => r.id));
        } catch (e) { showError("Ошибка при сохранении порядка"); }
    };

    const handleMoveDown = async (index) => {
        if (index === results.length - 1) return;
        const newResults = [...results];
        [newResults[index + 1], newResults[index]] = [newResults[index], newResults[index + 1]];
        setResults(newResults);
        try {
            await methodicalService.updateResultOrder(newResults.map(r => r.id));
        } catch (e) { showError("Ошибка при сохранении порядка"); }
    };

    // ========== Добавление/Редактирование ==========
    const resetForm = () => {
        setEditingResult(null);
        setForm({ title: "", external_url: "", file_name: null, file_path: null, new_file: null, group_id: null });
    };

    const handleOpenAdd = () => {
        resetForm();
        setShowModal(true);
    };

    const handleOpenEdit = (result) => {
        setEditingResult(result);
        setForm({
            title: result.title,
            external_url: result.external_url ?? "",
            file_name: result.file_name,
            file_path: result.file_path,
            new_file: null,
            group_id: result.group_id || null
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        resetForm();
        setShowModal(false);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setForm(prev => ({ ...prev, new_file: file, file_name: file.name }));
    };

    const handleOpen = async (result) => {
        try {
            if (result.file_path) {
                if (!window.electronAPI?.file?.open) return showError("Перезапустите приложение");
                const res = await window.electronAPI.file.open(result.file_path);
                if (!res.success) showError(`Не удалось открыть файл: ${res.error}`);
            } else if (result.external_url) {
                window.open(result.external_url, "_blank", "noopener,noreferrer");
            }
        } catch (e) { showError("Ошибка при открытии документа"); }
    };

    const handleSave = async () => {
        if (!form.title.trim()) return showError("Введите название");
        if (!form.new_file && !form.file_name && !form.external_url.trim()) return showError("Прикрепите файл или ссылку");

        try {
            let file_path = form.file_path;
            let file_name = form.file_name;

            if (form.new_file) {
                const saved = await methodicalService.saveFileFromInput(form.new_file);
                if (saved) {
                    file_path = saved.file_path;
                    file_name = saved.file_name;
                }
            }

            const payload = {
                section_id: sectionId,
                title: form.title.trim(),
                external_url: form.external_url.trim() || null,
                file_path,
                file_name,
                group_id: form.group_id ? Number(form.group_id) : null
            };

            if (editingResult) {
                await methodicalService.updateResult(editingResult.id, payload);
                showAlert("Итог обновлён");
            } else {
                await methodicalService.addResult(payload);
                showAlert("Итог добавлен");
            }
            handleCloseModal();
            await loadData();
            onChanged?.();
        } catch (e) {
            console.error(e);
            showError("Ошибка при сохранении");
        }
    };

    const handleBulkUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        setBulkLoading(true);
        let successCount = 0;

        const targetGroupId = (activeGroupId !== "all" && activeGroupId !== "none") 
            ? Number(activeGroupId) 
            : null;

        try {
            for (const file of files) {
                const saved = await methodicalService.saveFileFromInput(file);
                if (!saved) continue;
                const title = file.name.replace(/\.[^/.]+$/, "");

                await methodicalService.addResult({
                    section_id: sectionId,
                    title,
                    external_url: null,
                    file_name: saved.file_name,
                    file_path: saved.file_path,
                    group_id: targetGroupId
                });
                successCount++;
            }
            if (successCount > 0) {
                showAlert(`Успешно загружено: ${successCount} ${targetGroupId ? 'в выбранную группу' : 'без группы'}`);
                await loadData();
                onChanged?.();
            }
        } catch (err) { showError("Ошибка при массовой загрузке"); } 
        finally { setBulkLoading(false); e.target.value = ""; }
    };

    const handleDelete = async (result) => {
        if (!(await showConfirm(`Удалить итог "${result.title}"?`))) return;
        try {
            await methodicalService.deleteResult(result.id);
            await loadData();
            onChanged?.();
            showAlert("Итог удалён");
        } catch (e) { showError("Ошибка при удалении"); }
    };

    // Фильтрация результатов
    const filteredResults = results.filter(r => {
        if (activeGroupId === "all") return true;
        if (activeGroupId === "none") return !r.group_id;
        return r.group_id === Number(activeGroupId);
    });

    return (
        <div>
            {error && <ErrorMassage message={error} onClose={clearError} />}

            <div className={common.section_header}>
                <h3 className={common.section_title}>Итоги работы, результаты</h3>
                <div className={styles.header_actions}>
                    <button className={common.add_table_btn} onClick={() => setShowGroupsModal(true)}>
                        ⚙️ Управление группами
                    </button>
                    <button className={common.add_btn} onClick={handleOpenAdd}>
                        + Добавить итог
                    </button>
                    <label className={`${common.add_btn} ${styles.bulk_btn}`} title="Загрузит файлы в группу, выбранную в фильтре">
                        {bulkLoading ? "Загрузка..." : "📁 Массово"}
                        <input type="file" multiple style={{ display: "none" }} onChange={handleBulkUpload} disabled={bulkLoading} />
                    </label>
                </div>
            </div>

            {/* Фильтр по группам */}
            <div style={{ marginBottom: '2vh', display: 'flex', gap: '1vw', alignItems: 'center' }}>
                <span style={{ fontWeight: 500, fontSize: '1.2vw' }}>Фильтр:</span>
                <select 
                    value={activeGroupId} 
                    onChange={(e) => setActiveGroupId(e.target.value)}
                    style={{ padding: '0.6vh 1vw', fontSize: '1.2vw', borderRadius: '0.4vw', border: '1px solid #ccc' }}
                >
                    <option value="all">Все материалы ({results.length})</option>
                    <option value="none">Без группы ({results.filter(r => !r.group_id).length})</option>
                    {groups.map(g => (
                        <option key={g.id} value={g.id}>{g.title} ({g.items_count})</option>
                    ))}
                </select>
            </div>

            {loading ? (
                <div className={common.empty_state}><p>Загрузка...</p></div>
            ) : filteredResults.length === 0 ? (
                <div className={common.empty_state}><p>В этой группе пока нет материалов</p></div>
            ) : (
                <div className={styles.results_grid}>
                    {filteredResults.map((result) => {
                        const group = groups.find(g => g.id === result.group_id);
                        return (
                            <div key={result.id} className={styles.result_card}>
                                <div className={styles.card_top_row}>
                                    <div>
                                        <h4 className={styles.result_title}>{result.title}</h4>
                                        {group && <span style={{ fontSize: '0.9vw', color: '#007aff', display: 'block', marginTop: '4px' }}>📁 {group.title}</span>}
                                    </div>
                                    <div className={styles.sort_controls}>
                                        <button className={styles.sort_btn} onClick={() => handleMoveUp(results.indexOf(result))} disabled={results.indexOf(result) === 0}>⬆️</button>
                                        <button className={styles.sort_btn} onClick={() => handleMoveDown(results.indexOf(result))} disabled={results.indexOf(result) === results.length - 1}>⬇️</button>
                                    </div>
                                </div>
                                <div className={styles.result_meta}>
                                    {result.file_name ? <span className={styles.result_file}>📄 {result.file_name}</span> : <span className={styles.result_url}>🔗 Внешняя ссылка</span>}
                                </div>
                                <div className={styles.result_actions}>
                                    <button className={common.open_btn} onClick={() => handleOpen(result)}>Открыть</button>
                                    <button className={common.view_btn} onClick={() => handleOpenEdit(result)}>Изменить</button>
                                    <button className={common.delete_btn} onClick={() => handleDelete(result)}>Удалить</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Модалка добавления/редактирования */}
            {showModal && (
                <div className={common.modal_overlay} onClick={handleCloseModal}>
                    <div className={common.modal} onClick={(e) => e.stopPropagation()}>
                        <h3>{editingResult ? "Редактировать итог" : "Новый итог"}</h3>
                        
                        <div className={common.form_group}>
                            <label>Название *</label>
                            <input type="text" value={form.title} onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))} autoFocus />
                        </div>

                        <div className={common.form_group}>
                            <label>Группа</label>
                            <select value={form.group_id || ""} onChange={(e) => setForm(prev => ({ ...prev, group_id: e.target.value || null }))}>
                                <option value="">— Без группы —</option>
                                {groups.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
                            </select>
                        </div>

                        <div className={common.form_group}>
                            <label>Внешняя ссылка</label>
                            <input type="url" value={form.external_url} onChange={(e) => setForm(prev => ({ ...prev, external_url: e.target.value }))} placeholder="https://..." />
                        </div>

                        <div className={common.form_group}>
                            <label>Файл</label>
                            <div className={common.file_upload_container}>
                                <input type="file" id="resultFile" onChange={handleFileChange} className={common.file_input} />
                                <label htmlFor="resultFile" className={common.file_upload_label}>{form.file_name ?? "Выберите файл"}</label>
                            </div>
                        </div>

                        <div className={common.modal_actions}>
                            <button className={common.cancel_btn} onClick={handleCloseModal}>Отмена</button>
                            <button className={common.submit_btn} onClick={handleSave}>Сохранить</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Модалка управления группами */}
            {showGroupsModal && (
                <div className={common.modal_overlay} onClick={() => setShowGroupsModal(false)}>
                    <div className={common.modal} onClick={e => e.stopPropagation()}>
                        <h3>Управление группами</h3>
                        
                        <div style={{ display: 'flex', gap: '1vw', marginBottom: '2vh' }}>
                            <input 
                                type="text" 
                                value={newGroupTitle} 
                                onChange={e => setNewGroupTitle(e.target.value)} 
                                placeholder="Название новой группы" 
                                style={{ flex: 1, padding: '0.8vh 1vw', borderRadius: '0.4vw', border: '1px solid #ccc' }}
                            />
                            <button className={common.submit_btn} onClick={handleAddGroup}>Добавить</button>
                        </div>

                        <div style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            {groups.length === 0 ? <p style={{ color: '#666' }}>Групп пока нет</p> : (
                                groups.map((g, index) => (
                                    <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1vh 0', borderBottom: '1px solid #eee', gap: '1vw' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1vw', flex: 1 }}>
                                            {/* Стрелочки для порядка */}
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                <button 
                                                    className={styles.sort_btn_small} 
                                                    onClick={() => handleMoveGroupUp(index)}
                                                    disabled={index === 0}
                                                    title="Переместить вверх"
                                                >⬆️</button>
                                                <button 
                                                    className={styles.sort_btn_small} 
                                                    onClick={() => handleMoveGroupDown(index)}
                                                    disabled={index === groups.length - 1}
                                                    title="Переместить вниз"
                                                >⬇️</button>
                                            </div>
                                            <span>{g.title} <span style={{color: '#999', fontSize: '0.9vw'}}>({g.items_count} шт.)</span></span>
                                        </div>
                                        <button className={common.delete_btn} onClick={() => handleDeleteGroup(g)}>Удалить</button>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className={common.modal_actions} style={{ marginTop: '2vh' }}>
                            <button className={common.cancel_btn} onClick={() => setShowGroupsModal(false)}>Закрыть</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminSectionResults;