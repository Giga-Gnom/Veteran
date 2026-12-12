class MethodicalService {
    // ========== Справочники ==========
    async getSections() {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT * FROM methodical_sections ORDER BY sort_order ASC`,
            []
        );
    }

    async getDocumentTypes() {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT * FROM methodical_document_types ORDER BY sort_order ASC`,
            []
        );
    }

    async getSectionsWithCounts() {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT s.*,
                (SELECT COUNT(*) FROM methodical_documents d WHERE d.section_id = s.id) AS documents_count,
                (SELECT COUNT(*) FROM methodical_partners p WHERE p.section_id = s.id) AS partners_count,
                (SELECT COUNT(*) FROM methodical_results r WHERE r.section_id = s.id) AS results_count
             FROM methodical_sections s
             ORDER BY s.sort_order ASC`,
            []
        );
    }

    // ========== Документы ==========
    async getDocumentsBySection(sectionId) {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT * FROM methodical_documents
             WHERE section_id = ?
             ORDER BY sort_order ASC, created_at DESC`,
            [sectionId]
        );
    }

    async addDocument(data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.insert('methodical_documents', data);
    }

    async updateDocument(id, data) {
        if (!window.electronAPI) return null;
        const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
        return await window.electronAPI.database.execute(
            `UPDATE methodical_documents SET ${sets} WHERE id = ?`,
            [...Object.values(data), id]
        );
    }

    async deleteDocument(id) {
        if (!window.electronAPI) return false;
        return await window.electronAPI.database.delete('methodical_documents', id);
    }

    async updateDocumentOrder(orderedIds) {
        if (!window.electronAPI) return;
        for (let i = 0; i < orderedIds.length; i++) {
            await window.electronAPI.database.execute(
                `UPDATE methodical_documents SET sort_order = ? WHERE id = ?`,
                [i, orderedIds[i]]
            );
        }
    }

    // ========== Партнёры ==========
    async getPartnersBySection(sectionId) {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT * FROM methodical_partners WHERE section_id = ? ORDER BY sort_order ASC, created_at DESC`,
            [sectionId]
        );
    }

    async addPartner(data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.insert('methodical_partners', data);
    }

    async updatePartner(id, data) {
        if (!window.electronAPI) return null;
        const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
        return await window.electronAPI.database.execute(
            `UPDATE methodical_partners SET ${sets} WHERE id = ?`,
            [...Object.values(data), id]
        );
    }

    async deletePartner(id) {
        if (!window.electronAPI) return false;
        return await window.electronAPI.database.delete('methodical_partners', id);
    }

    async updatePartnerOrder(orderedIds) {
        if (!window.electronAPI) return;
        for (let i = 0; i < orderedIds.length; i++) {
            await window.electronAPI.database.execute(
                `UPDATE methodical_partners SET sort_order = ? WHERE id = ?`,
                [i, orderedIds[i]]
            );
        }
    }

    // ========== Итоги ==========
    async getResultsBySection(sectionId) {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT * FROM methodical_results WHERE section_id = ? ORDER BY sort_order ASC, created_at DESC`,
            [sectionId]
        );
    }

    async addResult(data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.insert('methodical_results', data);
    }

    async updateResult(id, data) {
        if (!window.electronAPI) return null;
        const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
        return await window.electronAPI.database.execute(
            `UPDATE methodical_results SET ${sets} WHERE id = ?`,
            [...Object.values(data), id]
        );
    }

    async deleteResult(id) {
        if (!window.electronAPI) return false;
        return await window.electronAPI.database.delete('methodical_results', id);
    }

    async updateResultOrder(orderedIds) {
        if (!window.electronAPI) return;
        for (let i = 0; i < orderedIds.length; i++) {
            await window.electronAPI.database.execute(
                `UPDATE methodical_results SET sort_order = ? WHERE id = ?`,
                [i, orderedIds[i]]
            );
        }
    }

    // ========== Лекции ==========
    // async getLectures() {
    //     if (!window.electronAPI) return [];
    //     return await window.electronAPI.database.execute(
    //         `SELECT * FROM methodical_lectures ORDER BY sort_order ASC, created_at DESC`,
    //         []
    //     );
    // }

    // async addLecture(data) {
    //     if (!window.electronAPI) return null;
    //     return await window.electronAPI.database.insert('methodical_lectures', data);
    // }

    // async updateLecture(id, data) {
    //     if (!window.electronAPI) return null;
    //     const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
    //     return await window.electronAPI.database.execute(
    //         `UPDATE methodical_lectures SET ${sets} WHERE id = ?`,
    //         [...Object.values(data), id]
    //     );
    // }

    // async deleteLecture(id) {
    //     if (!window.electronAPI) return false;
    //     return await window.electronAPI.database.delete('methodical_lectures', id);
    // }

    // async updateLectureOrder(orderedIds) {
    //     if (!window.electronAPI) return;
    //     for (let i = 0; i < orderedIds.length; i++) {
    //         await window.electronAPI.database.execute(
    //             `UPDATE methodical_lectures SET sort_order = ? WHERE id = ?`,
    //             [i, orderedIds[i]]
    //         );
    //     }
    // }

    // ========== План работы — таблицы ==========
    async getWorkPlans() {
        if (!window.electronAPI) return [];
        const rows = await window.electronAPI.database.execute(
            `SELECT * FROM methodical_work_plans ORDER BY sort_order ASC, created_at DESC`,
            []
        );
        return rows.map(r => ({
            ...r,
            columns: this._safeParse(r.columns, [])
        }));
    }

        async addWorkPlan(data) {
        if (!window.electronAPI) return null;
        const payload = {
            title: data.title,
            plan_type: data.plan_type || 'table',
            columns: JSON.stringify(data.columns ?? []),
            file_path: data.file_path || null,
            file_name: data.file_name || null
        };
        return await window.electronAPI.database.insert('methodical_work_plans', payload);
    }

    async updateWorkPlan(id, data) {
        if (!window.electronAPI) return null;
        const payload = { ...data };
        if (Array.isArray(payload.columns)) {
            payload.columns = JSON.stringify(payload.columns);
        }
        const sets = Object.keys(payload).map(k => `${k} = ?`).join(', ');
        return await window.electronAPI.database.execute(
            `UPDATE methodical_work_plans SET ${sets} WHERE id = ?`,
            [...Object.values(payload), id]
        );
    }

    async deleteWorkPlan(id) {
        if (!window.electronAPI) return false;
        return await window.electronAPI.database.delete('methodical_work_plans', id);
    }

    async updateWorkPlanOrder(orderedIds) {
        if (!window.electronAPI) return;
        for (let i = 0; i < orderedIds.length; i++) {
            await window.electronAPI.database.execute(
                `UPDATE methodical_work_plans SET sort_order = ? WHERE id = ?`,
                [i, orderedIds[i]]
            );
        }
    }

    // ========== План работы — строки ==========
    async getPlanRows(planId) {
        if (!window.electronAPI) return [];
        const rows = await window.electronAPI.database.execute(
            `SELECT * FROM methodical_work_plan_rows WHERE plan_id = ? ORDER BY id ASC`,
            [planId]
        );
        return rows.map(r => ({ ...r, data: this._safeParse(r.data, {}) }));
    }

    async addPlanRow(planId, data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.insert('methodical_work_plan_rows', {
            plan_id: planId,
            data: JSON.stringify(data ?? {})
        });
    }

    async updatePlanRow(id, data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.execute(
            `UPDATE methodical_work_plan_rows SET data = ? WHERE id = ?`,
            [JSON.stringify(data ?? {}), id]
        );
    }

    async deletePlanRow(id) {
        if (!window.electronAPI) return false;
        return await window.electronAPI.database.delete('methodical_work_plan_rows', id);
    }

    // ========== Утилиты ==========
    _safeParse(str, fallback) {
        if (str === null || str === undefined) return fallback;
        if (typeof str !== 'string') return str;
        try { return JSON.parse(str); } catch { return fallback; }
    }

    // ========== Хелпер для файлов ==========
    async saveFileFromInput(file) {
        if (!window.electronAPI || !file) return null;
        const arrayBuffer = await file.arrayBuffer();
        const buffer = new Uint8Array(arrayBuffer);
        return await window.electronAPI.file.save(file.name, buffer);
    }

    async getWorkPlanById(id) {
        if (!window.electronAPI) return null;
        const rows = await window.electronAPI.database.execute(
            `SELECT * FROM methodical_work_plans WHERE id = ?`,
            [id]
        );
        if (!rows[0]) return null;
        
        const plan = rows[0];
        return {
            ...plan,
            columns: this._safeParse(plan.columns, [])
        };
    }

        // ========== Группы результатов ==========
    async getResultGroups(sectionId) {
        if (!window.electronAPI) return [];
        return await window.electronAPI.database.execute(
            `SELECT g.*, 
                (SELECT COUNT(*) FROM methodical_results r WHERE r.group_id = g.id) AS items_count
             FROM methodical_result_groups g 
             WHERE g.section_id = ? 
             ORDER BY g.sort_order ASC, g.id ASC`,
            [sectionId]
        );
    }

    async addResultGroup(data) {
        if (!window.electronAPI) return null;
        return await window.electronAPI.database.insert('methodical_result_groups', data);
    }

    async updateResultGroup(id, data) {
        if (!window.electronAPI) return null;
        const sets = Object.keys(data).map(k => `${k} = ?`).join(', ');
        return await window.electronAPI.database.execute(
            `UPDATE methodical_result_groups SET ${sets} WHERE id = ?`,
            [...Object.values(data), id]
        );
    }

    async deleteResultGroup(id) {
        if (!window.electronAPI) return false;
        // Благодаря ON DELETE SET NULL, результаты из удалённой группы станут "Без группы"
        return await window.electronAPI.database.delete('methodical_result_groups', id);
    }

    async updateResultGroupOrder(orderedIds) {
        if (!window.electronAPI) return;
        for (let i = 0; i < orderedIds.length; i++) {
            await window.electronAPI.database.execute(
                `UPDATE methodical_result_groups SET sort_order = ? WHERE id = ?`,
                [i, orderedIds[i]]
            );
        }
    }
}

export default new MethodicalService();


