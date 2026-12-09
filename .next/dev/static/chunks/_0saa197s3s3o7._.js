(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/vocab/site-header.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SiteHeader",
    ()=>SiteHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$bookmark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-bookmark.mjs [app-client] (ecmascript) <export default as BookMarked>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$gamepad$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Gamepad2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/gamepad-2.mjs [app-client] (ecmascript) <export default as Gamepad2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.mjs [app-client] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layout-dashboard.mjs [app-client] (ecmascript) <export default as LayoutDashboard>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$library$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Library$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/library.mjs [app-client] (ecmascript) <export default as Library>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/utils.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const links = [
    {
        href: '/',
        label: '대시보드',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layout$2d$dashboard$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LayoutDashboard$3e$__["LayoutDashboard"]
    },
    {
        href: '/words',
        label: '내 단어장',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$library$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Library$3e$__["Library"]
    },
    {
        href: '/study',
        label: '암기하기',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"]
    },
    {
        href: '/game',
        label: '게임',
        icon: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$gamepad$2d$2$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Gamepad2$3e$__["Gamepad2"]
    }
];
function SiteHeader() {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-3 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:py-0",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    href: "/",
                    className: "flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$bookmark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookMarked$3e$__["BookMarked"], {
                                className: "size-4",
                                "aria-hidden": "true"
                            }, void 0, false, {
                                fileName: "[project]/components/vocab/site-header.tsx",
                                lineNumber: 26,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/vocab/site-header.tsx",
                            lineNumber: 25,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "font-serif text-xl font-bold tracking-tight",
                            children: "단어장"
                        }, void 0, false, {
                            fileName: "[project]/components/vocab/site-header.tsx",
                            lineNumber: 28,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/vocab/site-header.tsx",
                    lineNumber: 21,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                    "aria-label": "주요 메뉴",
                    className: "-mx-1 overflow-x-auto",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "flex items-center gap-1 px-1",
                        children: links.map(({ href, label, icon: Icon })=>{
                            const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                className: "flex-1 sm:flex-none",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    href: href,
                                    "aria-current": active ? 'page' : undefined,
                                    className: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$utils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["cn"])('flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4', active ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Icon, {
                                            className: "size-4 shrink-0",
                                            "aria-hidden": "true"
                                        }, void 0, false, {
                                            fileName: "[project]/components/vocab/site-header.tsx",
                                            lineNumber: 47,
                                            columnNumber: 21
                                        }, this),
                                        label
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/vocab/site-header.tsx",
                                    lineNumber: 37,
                                    columnNumber: 19
                                }, this)
                            }, href, false, {
                                fileName: "[project]/components/vocab/site-header.tsx",
                                lineNumber: 36,
                                columnNumber: 17
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/vocab/site-header.tsx",
                        lineNumber: 32,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/vocab/site-header.tsx",
                    lineNumber: 31,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/vocab/site-header.tsx",
            lineNumber: 20,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/vocab/site-header.tsx",
        lineNumber: 19,
        columnNumber: 5
    }, this);
}
_s(SiteHeader, "xbyQPtUVMO7MNj7WjJlpdWqRcTo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c = SiteHeader;
var _c;
__turbopack_context__.k.register(_c, "SiteHeader");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-client] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/vocab-store.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ALL_SET_ID",
    ()=>ALL_SET_ID,
    "VocabProvider",
    ()=>VocabProvider,
    "useVocab",
    ()=>useVocab
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$words$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/words.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const ALL_SET_ID = 'all';
const seedSets = [
    {
        id: 'set-1',
        name: '성격과 태도',
        description: '사람의 성향을 묘사할 때 자주 쓰는 형용사 모음.',
        wordIds: [
            3,
            4,
            9,
            10,
            11,
            13,
            16
        ]
    },
    {
        id: 'set-2',
        name: '감정과 분위기',
        description: '글의 정서와 장면의 분위기를 표현하는 단어들.',
        wordIds: [
            1,
            7,
            14,
            15
        ]
    },
    {
        id: 'set-3',
        name: '여러 뜻을 가진 단어',
        description: '품사와 뜻이 여러 개라 헷갈리기 쉬운 단어.',
        wordIds: [
            17,
            18
        ]
    },
    {
        id: 'set-4',
        name: '시험 고난도',
        description: '독해에서 자주 막히는 어려운 단어.',
        wordIds: [
            2,
            5,
            6,
            8,
            12
        ]
    }
];
const VocabContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
function VocabProvider({ children }) {
    _s();
    const [words, setWords] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$words$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["words"]);
    const [customSets, setCustomSets] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(seedSets);
    const [knownIds, setKnownIds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "VocabProvider.useState": ()=>new Set()
    }["VocabProvider.useState"]);
    const [starredIds, setStarredIds] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "VocabProvider.useState": ()=>new Set()
    }["VocabProvider.useState"]);
    const nextWordId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(1000);
    const nextSetId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(seedSets.length + 1);
    const wordsById = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "VocabProvider.useMemo[wordsById]": ()=>new Map(words.map({
                "VocabProvider.useMemo[wordsById]": (word)=>[
                        word.id,
                        word
                    ]
            }["VocabProvider.useMemo[wordsById]"]))
    }["VocabProvider.useMemo[wordsById]"], [
        words
    ]);
    const sets = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "VocabProvider.useMemo[sets]": ()=>[
                {
                    id: ALL_SET_ID,
                    name: '전체',
                    description: '내가 가진 모든 단어가 모여 있어요.',
                    wordIds: words.map({
                        "VocabProvider.useMemo[sets]": (word)=>word.id
                    }["VocabProvider.useMemo[sets]"]),
                    locked: true
                },
                ...customSets.map({
                    "VocabProvider.useMemo[sets]": (set)=>({
                            ...set,
                            locked: false
                        })
                }["VocabProvider.useMemo[sets]"])
            ]
    }["VocabProvider.useMemo[sets]"], [
        words,
        customSets
    ]);
    const toggleKnown = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[toggleKnown]": (id)=>{
            setKnownIds({
                "VocabProvider.useCallback[toggleKnown]": (previous)=>{
                    const next = new Set(previous);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                }
            }["VocabProvider.useCallback[toggleKnown]"]);
        }
    }["VocabProvider.useCallback[toggleKnown]"], []);
    const toggleStarred = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[toggleStarred]": (id)=>{
            setStarredIds({
                "VocabProvider.useCallback[toggleStarred]": (previous)=>{
                    const next = new Set(previous);
                    if (next.has(id)) next.delete(id);
                    else next.add(id);
                    return next;
                }
            }["VocabProvider.useCallback[toggleStarred]"]);
        }
    }["VocabProvider.useCallback[toggleStarred]"], []);
    const createSet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[createSet]": (input)=>{
            const created = input.newWords.map({
                "VocabProvider.useCallback[createSet].created": (entry)=>({
                        id: nextWordId.current++,
                        word: entry.word.trim(),
                        senses: entry.senses,
                        ipa: '',
                        example: '',
                        translation: ''
                    })
            }["VocabProvider.useCallback[createSet].created"]);
            const id = `set-${nextSetId.current++}`;
            setWords({
                "VocabProvider.useCallback[createSet]": (previous)=>[
                        ...previous,
                        ...created
                    ]
            }["VocabProvider.useCallback[createSet]"]);
            setCustomSets({
                "VocabProvider.useCallback[createSet]": (previous)=>[
                        ...previous,
                        {
                            id,
                            name: input.name.trim(),
                            description: input.description.trim(),
                            wordIds: [
                                ...input.wordIds,
                                ...created.map({
                                    "VocabProvider.useCallback[createSet]": (word)=>word.id
                                }["VocabProvider.useCallback[createSet]"])
                            ]
                        }
                    ]
            }["VocabProvider.useCallback[createSet]"]);
            return id;
        }
    }["VocabProvider.useCallback[createSet]"], []);
    const updateSet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[updateSet]": (id, update)=>{
            setCustomSets({
                "VocabProvider.useCallback[updateSet]": (previous)=>previous.map({
                        "VocabProvider.useCallback[updateSet]": (set)=>set.id === id ? {
                                ...set,
                                name: update.name.trim(),
                                description: update.description.trim(),
                                wordIds: update.wordIds
                            } : set
                    }["VocabProvider.useCallback[updateSet]"])
            }["VocabProvider.useCallback[updateSet]"]);
        }
    }["VocabProvider.useCallback[updateSet]"], []);
    const deleteSet = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[deleteSet]": (id)=>{
            setCustomSets({
                "VocabProvider.useCallback[deleteSet]": (previous)=>previous.filter({
                        "VocabProvider.useCallback[deleteSet]": (set)=>set.id !== id
                    }["VocabProvider.useCallback[deleteSet]"])
            }["VocabProvider.useCallback[deleteSet]"]);
        }
    }["VocabProvider.useCallback[deleteSet]"], []);
    const getSetWords = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VocabProvider.useCallback[getSetWords]": (id)=>{
            const set = sets.find({
                "VocabProvider.useCallback[getSetWords].set": (item)=>item.id === id
            }["VocabProvider.useCallback[getSetWords].set"]);
            if (!set) return [];
            return set.wordIds.flatMap({
                "VocabProvider.useCallback[getSetWords]": (wordId)=>{
                    const word = wordsById.get(wordId);
                    return word ? [
                        word
                    ] : [];
                }
            }["VocabProvider.useCallback[getSetWords]"]);
        }
    }["VocabProvider.useCallback[getSetWords]"], [
        sets,
        wordsById
    ]);
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "VocabProvider.useMemo[value]": ()=>({
                words,
                sets,
                knownIds,
                starredIds,
                toggleStarred,
                toggleKnown,
                createSet,
                updateSet,
                deleteSet,
                getSetWords
            })
    }["VocabProvider.useMemo[value]"], [
        words,
        sets,
        knownIds,
        starredIds,
        toggleStarred,
        toggleKnown,
        createSet,
        updateSet,
        deleteSet,
        getSetWords
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(VocabContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/lib/vocab-store.tsx",
        lineNumber: 206,
        columnNumber: 10
    }, this);
}
_s(VocabProvider, "fkNhYAom7CmhiNGezL+zFzP63Ns=");
_c = VocabProvider;
function useVocab() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(VocabContext);
    if (!context) throw new Error('useVocab must be used within VocabProvider');
    return context;
}
_s1(useVocab, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "VocabProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/words.json.[json].cjs [app-client] (ecmascript)", ((__turbopack_context__, module, exports) => {

module.exports = [
    {
        "id": 1,
        "word": "ephemeral",
        "ipa": "/ɪˈfem.ər.əl/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "하루살이처럼 짧은",
                    "덧없는"
                ]
            }
        ],
        "example": "Fame in the digital age can be ephemeral.",
        "translation": "디지털 시대의 명성은 덧없을 수 있다."
    },
    {
        "id": 2,
        "word": "serendipity",
        "ipa": "/ˌser.ənˈdɪp.ə.ti/",
        "senses": [
            {
                "pos": "명사",
                "meanings": [
                    "뜻밖의 행운",
                    "우연한 발견"
                ]
            }
        ],
        "example": "We found the cafe by pure serendipity.",
        "translation": "우리는 순전히 우연으로 그 카페를 발견했다."
    },
    {
        "id": 3,
        "word": "resilient",
        "ipa": "/rɪˈzɪl.i.ənt/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "회복력 있는",
                    "탄력적인"
                ]
            }
        ],
        "example": "Children are often more resilient than adults expect.",
        "translation": "아이들은 어른들의 예상보다 회복력이 강한 경우가 많다."
    },
    {
        "id": 4,
        "word": "meticulous",
        "ipa": "/məˈtɪk.jə.ləs/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "꼼꼼한",
                    "세심한"
                ]
            }
        ],
        "example": "She keeps meticulous notes of every meeting.",
        "translation": "그녀는 모든 회의를 꼼꼼하게 기록한다."
    },
    {
        "id": 5,
        "word": "ubiquitous",
        "ipa": "/juːˈbɪk.wɪ.təs/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "어디에나 있는",
                    "편재하는"
                ]
            }
        ],
        "example": "Smartphones have become ubiquitous.",
        "translation": "스마트폰은 어디에나 있는 물건이 되었다."
    },
    {
        "id": 6,
        "word": "eloquent",
        "ipa": "/ˈel.ə.kwənt/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "웅변의",
                    "말솜씨가 뛰어난"
                ]
            }
        ],
        "example": "He gave an eloquent speech about hope.",
        "translation": "그는 희망에 대해 유창한 연설을 했다."
    },
    {
        "id": 7,
        "word": "nostalgia",
        "ipa": "/nɒˈstæl.dʒə/",
        "senses": [
            {
                "pos": "명사",
                "meanings": [
                    "향수",
                    "지난날에 대한 그리움"
                ]
            }
        ],
        "example": "The old song filled her with nostalgia.",
        "translation": "그 오래된 노래는 그녀를 향수에 젖게 했다."
    },
    {
        "id": 8,
        "word": "ambiguous",
        "ipa": "/æmˈbɪɡ.ju.əs/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "애매한",
                    "두 가지로 해석되는"
                ]
            }
        ],
        "example": "The contract wording is ambiguous.",
        "translation": "계약서 문구가 모호하다."
    },
    {
        "id": 9,
        "word": "candid",
        "ipa": "/ˈkæn.dɪd/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "솔직한",
                    "숨김없는"
                ]
            }
        ],
        "example": "I appreciate your candid feedback.",
        "translation": "솔직한 피드백에 감사드립니다."
    },
    {
        "id": 10,
        "word": "diligent",
        "ipa": "/ˈdɪl.ɪ.dʒənt/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "근면한",
                    "성실한"
                ]
            }
        ],
        "example": "A diligent student reviews every day.",
        "translation": "성실한 학생은 매일 복습한다."
    },
    {
        "id": 11,
        "word": "frugal",
        "ipa": "/ˈfruː.ɡəl/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "검소한",
                    "절약하는"
                ]
            }
        ],
        "example": "They lead a frugal life in the countryside.",
        "translation": "그들은 시골에서 검소하게 산다."
    },
    {
        "id": 12,
        "word": "lucid",
        "ipa": "/ˈluː.sɪd/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "명쾌한",
                    "이해하기 쉬운"
                ]
            }
        ],
        "example": "Her explanation was clear and lucid.",
        "translation": "그녀의 설명은 분명하고 명쾌했다."
    },
    {
        "id": 13,
        "word": "pragmatic",
        "ipa": "/præɡˈmæt.ɪk/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "실용적인",
                    "현실적인"
                ]
            }
        ],
        "example": "We need a pragmatic approach to the problem.",
        "translation": "그 문제에는 실용적인 접근이 필요하다."
    },
    {
        "id": 14,
        "word": "tranquil",
        "ipa": "/ˈtræŋ.kwɪl/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "고요한",
                    "평온한"
                ]
            }
        ],
        "example": "The lake was tranquil at dawn.",
        "translation": "새벽의 호수는 고요했다."
    },
    {
        "id": 15,
        "word": "vivid",
        "ipa": "/ˈvɪv.ɪd/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "생생한",
                    "선명한"
                ]
            }
        ],
        "example": "I have a vivid memory of that summer.",
        "translation": "그 여름은 생생하게 기억난다."
    },
    {
        "id": 16,
        "word": "zealous",
        "ipa": "/ˈzel.əs/",
        "senses": [
            {
                "pos": "형용사",
                "meanings": [
                    "열성적인",
                    "열렬한"
                ]
            }
        ],
        "example": "He is a zealous supporter of the team.",
        "translation": "그는 그 팀의 열렬한 팬이다."
    },
    {
        "id": 17,
        "word": "subject",
        "ipa": "/ˈsʌb.dʒekt/",
        "senses": [
            {
                "pos": "명사",
                "meanings": [
                    "주제",
                    "과목",
                    "대상"
                ]
            },
            {
                "pos": "형용사",
                "meanings": [
                    "~의 영향을 받기 쉬운"
                ]
            },
            {
                "pos": "동사",
                "meanings": [
                    "복종시키다",
                    "겪게 하다"
                ]
            }
        ],
        "example": "The subject of the meeting was the new budget.",
        "translation": "회의의 주제는 새 예산이었다."
    },
    {
        "id": 18,
        "word": "address",
        "ipa": "/əˈdres/",
        "senses": [
            {
                "pos": "명사",
                "meanings": [
                    "주소",
                    "연설"
                ]
            },
            {
                "pos": "동사",
                "meanings": [
                    "연설하다",
                    "다루다, 해결하려 하다"
                ]
            }
        ],
        "example": "We need to address this problem before it grows.",
        "translation": "문제가 커지기 전에 해결해야 한다."
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/words.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "meaningText",
    ()=>meaningText,
    "partsOfSpeech",
    ()=>partsOfSpeech,
    "posAbbr",
    ()=>posAbbr,
    "posText",
    ()=>posText,
    "words",
    ()=>words
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$words$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/words.json.[json].cjs [app-client] (ecmascript)");
;
const words = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$words$2e$json$2e5b$json$5d2e$cjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"];
const partsOfSpeech = [
    '명사',
    '동사',
    '형용사',
    '부사',
    '기타'
];
const posAbbreviations = {
    명사: 'n.',
    동사: 'v.',
    형용사: 'adj.',
    부사: 'adv.',
    대명사: 'pron.',
    전치사: 'prep.',
    접속사: 'conj.',
    감탄사: 'interj.',
    기타: 'etc.'
};
const posAbbr = (pos)=>posAbbreviations[pos] ?? pos;
const meaningText = (word)=>word.senses.flatMap((sense)=>sense.meanings).join(', ');
const posText = (word)=>[
        ...new Set(word.senses.map((sense)=>sense.pos))
    ].join(' · ');
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_0saa197s3s3o7._.js.map