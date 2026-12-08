import { FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import {
    Article,
    ArticleBlock,
    ArticleBlockType,
    ArticleDraft,
    ArticleType,
} from '@/entities/Article';
import { getUserAuthData } from '@/entities/User';
import { $api } from '@/shared/api/api';
import {
    getRouteArticleDetails,
    getRouteArticles,
    getRouteForbidden,
} from '@/shared/const/router';
import { Button } from '@/shared/ui/redesigned/Button';
import { AppLink } from '@/shared/ui/redesigned/AppLink';
import cls from './ArticleEditor.module.scss';

interface ArticleEditorProps {
    id?: string;
}

const newArticle: ArticleDraft = {
    title: '',
    subtitle: '',
    img: '/media/technology.jpg',
    type: [ArticleType.IT],
    blocks: [
        { id: '1', type: ArticleBlockType.TEXT, title: '', paragraphs: [''] },
    ],
};

export const ArticleEditor = ({ id }: ArticleEditorProps) => {
    const { t } = useTranslation('article-details');
    const viewer = useSelector(getUserAuthData);
    const navigate = useNavigate();
    const [draft, setDraft] = useState(newArticle);
    const [authorId, setAuthorId] = useState<string>();
    const [isLoading, setLoading] = useState(Boolean(id));
    const [loadError, setLoadError] = useState(false);
    const [saveError, setSaveError] = useState(false);
    const [isSaving, setSaving] = useState(false);

    useEffect(() => {
        if (!id) return undefined;
        const controller = new AbortController();
        const loadArticle = async () => {
            try {
                const { data } = await $api.get<Article>(
                    getRouteArticleDetails(id),
                    {
                        params: { _expand: 'user' },
                        signal: controller.signal,
                    },
                );
                setAuthorId(data.user.id);
                setDraft({
                    title: data.title,
                    subtitle: data.subtitle,
                    img: data.img,
                    type: data.type,
                    blocks: data.blocks.length
                        ? data.blocks
                        : newArticle.blocks,
                });
            } catch {
                if (!controller.signal.aborted) setLoadError(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };
        loadArticle();
        return () => controller.abort();
    }, [id]);

    const updateBlock = (block: ArticleBlock) => {
        setDraft((current) => ({
            ...current,
            blocks: current.blocks.map((item) =>
                item.id === block.id ? block : item,
            ),
        }));
    };

    const addSection = () => {
        setDraft((current) => {
            const existingIds = new Set(
                current.blocks.map((block) => block.id),
            );
            let index = current.blocks.length + 1;
            while (existingIds.has(`section-${index}`)) index += 1;
            const section: ArticleBlock = {
                id: `section-${index}`,
                type: ArticleBlockType.TEXT,
                title: '',
                paragraphs: [''],
            };
            return { ...current, blocks: [...current.blocks, section] };
        });
    };

    const save = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isSaving) return;
        const blocks = draft.blocks.map((block) => {
            if (block.type !== ArticleBlockType.TEXT) return block;
            return {
                ...block,
                paragraphs: block.paragraphs
                    .map((text) => text.trim())
                    .filter(Boolean),
            };
        });
        if (
            blocks.some(
                (block) =>
                    block.type === ArticleBlockType.TEXT &&
                    !block.paragraphs.length,
            )
        ) {
            setSaveError(true);
            return;
        }
        setSaving(true);
        setSaveError(false);
        try {
            const payload = { ...draft, blocks };
            const { data } = id
                ? await $api.patch<Article>(getRouteArticleDetails(id), payload)
                : await $api.post<Article>(getRouteArticles(), payload);
            navigate(getRouteArticleDetails(data.id), { replace: true });
        } catch {
            setSaveError(true);
        } finally {
            setSaving(false);
        }
    };

    if (isLoading) return <p>{t('editor.loading')}</p>;
    if (loadError) return <p role="alert">{t('editor.loadError')}</p>;
    if (id && authorId !== viewer?.id)
        return <Navigate to={getRouteForbidden()} replace />;

    return (
        <form className={cls.editor} onSubmit={save}>
            <h1>{id ? t('editor.edit') : t('editor.create')}</h1>
            <fieldset disabled={isSaving}>
                <label htmlFor="article-title">
                    {t('editor.title')}
                    <input
                        id="article-title"
                        required
                        value={draft.title}
                        onChange={(event) => {
                            setDraft({ ...draft, title: event.target.value });
                        }}
                    />
                </label>
                <label htmlFor="article-subtitle">
                    {t('editor.subtitle')}
                    <input
                        id="article-subtitle"
                        value={draft.subtitle}
                        onChange={(event) => {
                            setDraft({
                                ...draft,
                                subtitle: event.target.value,
                            });
                        }}
                    />
                </label>
                <label htmlFor="article-cover">
                    {t('editor.cover')}
                    <input
                        id="article-cover"
                        required
                        value={draft.img}
                        onChange={(event) => {
                            setDraft({ ...draft, img: event.target.value });
                        }}
                    />
                </label>
                <label htmlFor="article-topic">
                    {t('editor.topic')}
                    <select
                        id="article-topic"
                        value={draft.type[0]}
                        onChange={(event) => {
                            setDraft({
                                ...draft,
                                type: [event.target.value as ArticleType],
                            });
                        }}
                    >
                        <option value={ArticleType.IT}>
                            {t('editor.technology')}
                        </option>
                        <option value={ArticleType.SCIENCE}>
                            {t('editor.science')}
                        </option>
                        <option value={ArticleType.ECONOMICS}>
                            {t('editor.economics')}
                        </option>
                    </select>
                </label>
                {draft.blocks.map((block) => {
                    if (block.type === ArticleBlockType.CODE) {
                        return (
                            <label
                                key={block.id}
                                htmlFor={`article-code-${block.id}`}
                            >
                                {t('editor.code')}
                                <textarea
                                    id={`article-code-${block.id}`}
                                    required
                                    value={block.code}
                                    onChange={(event) => {
                                        updateBlock({
                                            ...block,
                                            code: event.target.value,
                                        });
                                    }}
                                />
                            </label>
                        );
                    }
                    if (block.type === ArticleBlockType.IMAGE) {
                        return (
                            <div key={block.id} className={cls.block}>
                                <label htmlFor={`article-image-${block.id}`}>
                                    {t('editor.image')}
                                    <input
                                        id={`article-image-${block.id}`}
                                        required
                                        value={block.src}
                                        onChange={(event) => {
                                            updateBlock({
                                                ...block,
                                                src: event.target.value,
                                            });
                                        }}
                                    />
                                </label>
                                <label htmlFor={`article-caption-${block.id}`}>
                                    {t('editor.caption')}
                                    <input
                                        id={`article-caption-${block.id}`}
                                        value={block.title}
                                        onChange={(event) => {
                                            updateBlock({
                                                ...block,
                                                title: event.target.value,
                                            });
                                        }}
                                    />
                                </label>
                            </div>
                        );
                    }
                    return (
                        <div key={block.id} className={cls.block}>
                            <label
                                htmlFor={`article-section-title-${block.id}`}
                            >
                                {t('editor.sectionTitle')}
                                <input
                                    id={`article-section-title-${block.id}`}
                                    value={block.title ?? ''}
                                    onChange={(event) => {
                                        updateBlock({
                                            ...block,
                                            title: event.target.value,
                                        });
                                    }}
                                />
                            </label>
                            <label htmlFor={`article-section-${block.id}`}>
                                {t('editor.section')}
                                <textarea
                                    id={`article-section-${block.id}`}
                                    required
                                    value={block.paragraphs.join('\n\n')}
                                    onChange={(event) => {
                                        updateBlock({
                                            ...block,
                                            paragraphs:
                                                event.target.value.split(
                                                    '\n\n',
                                                ),
                                        });
                                    }}
                                />
                            </label>
                            {draft.blocks.length > 1 && (
                                <Button
                                    onClick={() =>
                                        setDraft((current) => ({
                                            ...current,
                                            blocks: current.blocks.filter(
                                                (item) => item.id !== block.id,
                                            ),
                                        }))
                                    }
                                >
                                    {t('editor.removeSection')}
                                </Button>
                            )}
                        </div>
                    );
                })}
                <Button onClick={addSection}>{t('editor.addSection')}</Button>
            </fieldset>
            {saveError && (
                <p className={cls.error} role="alert">
                    {t('editor.saveError')}
                </p>
            )}
            <div className={cls.actions}>
                <Button type="submit" disabled={isSaving}>
                    {t('editor.save')}
                </Button>
                <AppLink
                    to={id ? getRouteArticleDetails(id) : getRouteArticles()}
                >
                    {t('editor.cancel')}
                </AppLink>
            </div>
        </form>
    );
};
