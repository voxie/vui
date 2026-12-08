// The options a Select and a Combobox take, and the shape OptionList draws.
export type Option = { value: string | number; label: string; disabled?: boolean };
// Options under a heading, the way an `<optgroup>` holds them.
export type OptionGroup = { label: string; options: Option[] };

export type OptionRow = { option: Option; index: number };
export type OptionRows = { label?: string; rows: OptionRow[] };

// One shape for the list to render. Loose options gather into a group with no
// label, and every option carries its place in the flat list.
export function groupOptions(options: (Option | OptionGroup)[]): OptionRows[] {
	const groups: OptionRows[] = [];
	let index = 0;
	for (const entry of options) {
		const last = groups.at(-1);
		if ('options' in entry) {
			groups.push({ label: entry.label, rows: entry.options.map((option) => ({ option, index: index++ })) });
		} else if (last && last.label === undefined) {
			last.rows.push({ option: entry, index: index++ });
		} else {
			groups.push({ rows: [{ option: entry, index: index++ }] });
		}
	}
	return groups;
}
