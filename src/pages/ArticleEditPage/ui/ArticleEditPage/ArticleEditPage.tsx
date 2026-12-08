import { memo } from 'react';
import { useParams } from 'react-router-dom';
import { ArticleEditor } from '@/features/articleEditForm';
import { Page } from '@/widgets/Page';

interface ArticleEditPageProps {
    className?: string;
}

const ArticleEditPage = memo(({ className }: ArticleEditPageProps) => {
    const { id } = useParams<{ id: string }>();

    return (
        <Page className={className}>
            <ArticleEditor id={id} key={id ?? 'new'} />
        </Page>
    );
});

export default ArticleEditPage;
