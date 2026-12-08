import React from 'react';
import { ComponentMeta, ComponentStory } from '@storybook/react';

import { ArticleView } from '../../model/consts/articleConsts';
import { ArticleList } from './ArticleList';
import { Article } from '../../model/types/article';

export default {
    title: 'entities/Article/ArticleList',
    component: ArticleList,
    argTypes: {
        backgroundColor: { control: 'color' },
    },
} as ComponentMeta<typeof ArticleList>;

const Template: ComponentStory<typeof ArticleList> = (args) => (
    <ArticleList {...args} />
);

const article = {
    id: '1',
    title: 'Читаемый код на TypeScript',
    subtitle: 'Как описать границы модуля',
    img: '/media/technology.jpg',
    views: 1022,
    createdAt: '26.02.2022',
    user: {
        id: '1',
        username: 'editor',
        avatar: '/media/avatar.svg',
    },
    type: ['IT', 'SCIENCE', 'POLITICS', 'ECONOMICS'],
    blocks: [
        {
            id: '1',
            type: 'TEXT',
            title: 'Контракт между модулями',
            paragraphs: [
                'Явный тип показывает, какие данные ожидает модуль.',
                'Поля типа полезно именовать так же, как понятия в интерфейсе.',
                'Проверяйте входные данные на границе приложения, прежде чем передать их компонентам.',
            ],
        },
        {
            id: '4',
            type: 'CODE',
            code: '<!DOCTYPE html>\n<html>\n  <body>\n    <p id="hello"></p>\n\n    <script>\n      document.getElementById("hello").innerHTML = "Hello, world!";\n    </script>\n  </body>\n</html>;',
        },
        {
            id: '5',
            type: 'TEXT',
            title: 'Контракт между модулями',
            paragraphs: [
                'Явный тип показывает, какие данные ожидает модуль.',
                'Проверяйте входные данные на границе приложения, прежде чем передать их компонентам.',
            ],
        },
        {
            id: '2',
            type: 'IMAGE',
            src: '/media/science.jpg',
            title: 'Рисунок 1 - скриншот сайта',
        },
        {
            id: '3',
            type: 'CODE',
            code: "const path = require('path');\n\nconst server = jsonServer.create();\n\nconst router = jsonServer.router(path.resolve(__dirname, 'db.json'));\n\nserver.use(jsonServer.defaults({}));\nserver.use(jsonServer.bodyParser);",
        },
        {
            id: '7',
            type: 'TEXT',
            title: 'Контракт между модулями',
            paragraphs: [
                'Поля типа полезно именовать так же, как понятия в интерфейсе.',
                'Проверяйте входные данные на границе приложения, прежде чем передать их компонентам.',
            ],
        },
        {
            id: '8',
            type: 'IMAGE',
            src: '/media/science.jpg',
            title: 'Рисунок 1 - скриншот сайта',
        },
        {
            id: '9',
            type: 'TEXT',
            title: 'Контракт между модулями',
            paragraphs: [
                'Поля типа полезно именовать так же, как понятия в интерфейсе.',
            ],
        },
    ],
} as Article;

export const LoadingBig = Template.bind({});
LoadingBig.args = {
    articles: [],
    isLoading: true,
    view: ArticleView.BIG,
};

export const LoadingSmall = Template.bind({});
LoadingSmall.args = {
    articles: [],
    isLoading: true,
    view: ArticleView.SMALL,
};

export const ListSmall = Template.bind({});
ListSmall.args = {
    articles: new Array(9).fill(0).map((item, index) => ({
        ...article,
        id: String(index),
    })),
    isLoading: false,
    view: ArticleView.SMALL,
};

export const ListBig = Template.bind({});
ListBig.args = {
    articles: new Array(9).fill(0).map((item, index) => ({
        ...article,
        id: String(index),
    })),
    isLoading: false,
    view: ArticleView.BIG,
};
