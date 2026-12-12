import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import styles from "./ResultsPage.module.css";
import MyHat from "../../../../../Hat/MyHat";
import BeforePageButton from "../../../../../UI/MyButtons/BeforePageButton";
import methodicalService from "../../../../../../services/methodicalService";

const ResultsPage = () => {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [groups, setGroups] = useState([]);
    const [ungroupedCount, setUngroupedCount] = useState(0);
    const [sectionTitle, setSectionTitle] = useState("МЕТОДИЧЕСКИЙ");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [groupsData, resultsData, sectionsData] = await Promise.all([
                    methodicalService.getResultGroups(id),
                    methodicalService.getResultsBySection(id),
                    methodicalService.getSections()
                ]);
                
                setGroups(groupsData);
                setUngroupedCount(resultsData.filter(r => !r.group_id).length);
                
                const currentSection = sectionsData.find(s => String(s.id) === String(id));
                if (currentSection) setSectionTitle(currentSection.title.toUpperCase());
            } catch (err) {
                console.error("Ошибка загрузки:", err);
                setError("Не удалось загрузить данные");
            } finally {
                setLoading(false);
            }
        };
        if (id) loadData();
    }, [id]);

    return (
        <div className={styles.container}>
            <div className={styles.container_head}>
                <MyHat heading={sectionTitle} />
            </div>
        
            <div className={styles.container_contant}>
                {loading ? (
                    <div className={styles.status_message}>Загрузка...</div>
                ) : error ? (
                    <div className={styles.status_message} style={{ color: 'red' }}>{error}</div>
                ) : (groups.length === 0 && ungroupedCount === 0) ? (
                    <div className={styles.status_message}>Итогов работы пока нет</div>
                ) : (
                    <>
                        {/* Карточки групп */}
                        {groups.map((group) => (
                            <div 
                                key={group.id} 
                                className={styles.column_card}
                                onClick={() => navigate(`/metodkabinet/activity/${id}/results/group/${group.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <span className={styles.card_title}>📁 {group.title}</span>
                                <span className={styles.card_file_hint}>{group.items_count} материалов</span>
                            </div>
                        ))}

                        {/* Карточка "Без группы", если есть такие файлы */}
                        {ungroupedCount > 0 && (
                            <div 
                                className={styles.column_card}
                                onClick={() => navigate(`/metodkabinet/activity/${id}/results/group/none`)}
                                style={{ cursor: 'pointer', borderColor: '#94a3b8' }}
                            >
                                <span className={styles.card_title}>📂 Без группы</span>
                                <span className={styles.card_file_hint}>{ungroupedCount} материалов</span>
                            </div>
                        )}
                    </>
                )}
            </div>
        
            <div className={styles.container_button}>
                <Link to={`/metodkabinet/activity/${id}`}>
                    <BeforePageButton />
                </Link>
            </div>
        </div>
    );
};

export default ResultsPage;