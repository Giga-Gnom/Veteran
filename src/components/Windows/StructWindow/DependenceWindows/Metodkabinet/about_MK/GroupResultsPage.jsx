import { useEffect, useState, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import styles from "./ResultsPage.module.css";
import MyHat from "../../../../../Hat/MyHat";
import BeforePageButton from "../../../../../UI/MyButtons/BeforePageButton";
import PDFpage from "../about_MK/PDFpage";
import DocxViewer from "./DocxViewer";
import ImageViewer from "./ImageViewer";
import WebviewViewer from "./WebviewViewer";
import methodicalService from "../../../../../../services/methodicalService";

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg"];
const globalScroll = {};

const GroupResultsPage = () => {
    const { id, groupId } = useParams(); 
    
    const [results, setResults] = useState([]);
    const [groupTitle, setGroupTitle] = useState("Группа");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [pdfPath, setPdfPath] = useState(null);
    const [docxPath, setDocxPath] = useState(null);
    const [imagePath, setImagePath] = useState(null);
    const [webviewUrl, setWebviewUrl] = useState(null);

    const scrollRef = useRef(null);
    const scrollKey = `group_${groupId}`;

    // Восстановление скролла
    useEffect(() => {
        if (loading || pdfPath || docxPath || imagePath || webviewUrl) return;
        const targetScroll = globalScroll[scrollKey] || 0;
        if (targetScroll === 0) return;

        let attempts = 0;
        const interval = setInterval(() => {
            attempts++;
            const el = scrollRef.current;
            if (el) {
                el.scrollTop = targetScroll;
                if (Math.abs(el.scrollTop - targetScroll) < 2 || attempts > 30) clearInterval(interval);
            } else if (attempts > 30) clearInterval(interval);
        }, 50);
        return () => clearInterval(interval);
    }, [loading, pdfPath, docxPath, imagePath, webviewUrl, scrollKey]);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const allResults = await methodicalService.getResultsBySection(id);
                
                let filtered = [];
                if (groupId === "none") {
                    filtered = allResults.filter(r => !r.group_id);
                    setGroupTitle("Без группы");
                } else {
                    filtered = allResults.filter(r => r.group_id === Number(groupId));
                    const groups = await methodicalService.getResultGroups(id);
                    const group = groups.find(g => g.id === Number(groupId));
                    if (group) setGroupTitle(group.title.toUpperCase());
                }
                
                setResults(filtered);
            } catch (err) {
                setError("Не удалось загрузить данные");
            } finally {
                setLoading(false);
            }
        };
        if (id && groupId) loadData();
    }, [id, groupId]);

    const handleOpen = (item) => {
        if (!item.file_path) {
            if (item.external_url) setWebviewUrl(item.external_url);
            return;
        }
        const fileName = (item.file_name || "").toLowerCase();
        if (fileName.endsWith(".pdf")) setPdfPath(item.file_path);
        else if (fileName.endsWith(".docx")) setDocxPath(item.file_path);
        else if (IMAGE_EXTENSIONS.some(ext => fileName.endsWith(ext))) setImagePath(item.file_path);
        else alert("Этот формат нельзя открыть.");
    };

    if (pdfPath) return <PDFpage path={pdfPath} onClose={() => setPdfPath(null)} />;
    if (docxPath) return <DocxViewer filePath={docxPath} onClose={() => setDocxPath(null)} />;
    if (imagePath) return <ImageViewer filePath={imagePath} onClose={() => setImagePath(null)} />;
    if (webviewUrl) return <WebviewViewer url={webviewUrl} onClose={() => setWebviewUrl(null)} />;

    return (
        <div className={styles.container}>
            <div className={styles.container_head}>
                <MyHat heading={groupTitle} />
            </div>
        
            <div 
                className={styles.container_contant}
                ref={scrollRef}
                onScroll={(e) => { globalScroll[scrollKey] = e.currentTarget.scrollTop; }}
            >
                {loading ? (
                    <div className={styles.status_message}>Загрузка...</div>
                ) : error ? (
                    <div className={styles.status_message} style={{ color: 'red' }}>{error}</div>
                ) : results.length === 0 ? (
                    <div className={styles.status_message}>В этой группе пока нет материалов</div>
                ) : (
                    <div className={styles.group_grid}>
                        {results.map((item) => {
                            const isImage = IMAGE_EXTENSIONS.some(ext => (item.file_name || "").toLowerCase().endsWith(ext));
                            return (
                                <div 
                                    key={item.id} 
                                    className={styles.square_card}
                                    onClick={() => handleOpen(item)}
                                    style={{ cursor: (item.external_url || item.file_path) ? 'pointer' : 'default' }}
                                >
                                    {isImage ? (
                                        <img src={item.file_path} alt={item.title} />
                                    ) : (
                                        <span className={styles.card_text}>{item.title}</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        
            <div className={styles.container_button}>
                <Link to={`/metodkabinet/activity/${id}/results`}>
                    <BeforePageButton />
                </Link>
            </div>
        </div>
    );
};

export default GroupResultsPage;