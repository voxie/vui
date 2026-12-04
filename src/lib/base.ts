// Astro serves everything under `base` (see astro.config.mjs). Templates are
// written against the site root, so root-relative paths pass through here
// where they land in an href or src. Pure, so the hast plugin below can
// share it from the config.
export function applyBase(base: string, path: string): string {
	if (!path.startsWith('/') || path.startsWith('//')) return path;
	const prefix = base.replace(/\/+$/, '');
	const end = path.search(/[?#]/);
	const pathname = end === -1 ? path : path.slice(0, end);
	const suffix = end === -1 ? '' : path.slice(end);
	// Files keep their name; pages get the slash the server redirects to anyway.
	const slashed = pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname) ? pathname : pathname + '/';
	return prefix + slashed + suffix;
}

export function withBase(path: string): string {
	return applyBase(import.meta.env.BASE_URL, path);
}

// Rewrites root-relative hrefs in Markdown and MDX output, so prose can keep
// linking to `/docs/...`. Covers plain `<a>` and the href attribute on JSX
// components like `<Button href="/docs/...">`.
export function hastBaseLinks({ base = '/' } = {}) {
	const isHref = (attr: any) => attr.type === 'mdxJsxAttribute' && attr.name === 'href' && typeof attr.value === 'string';
	const jsx = {
		filter: [],
		visit(node: any, ctx: any) {
			if (!node.attributes.some(isHref)) return;
			// `setAttribute` would move the href to the end, past any spread.
			ctx.setField(
				node,
				'attributes',
				node.attributes.map((attr: any) => (isHref(attr) ? { ...attr, value: applyBase(base, attr.value) } : attr)),
			);
		},
	};
	return {
		name: 'base-links',
		element: {
			filter: ['a'],
			visit(node: any, ctx: any) {
				if (typeof node.properties.href === 'string') {
					ctx.setProperty(node, 'href', applyBase(base, node.properties.href));
				}
			},
		},
		mdxJsxFlowElement: jsx,
		mdxJsxTextElement: jsx,
	};
}
