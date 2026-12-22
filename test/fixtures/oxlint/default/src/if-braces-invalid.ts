export function check(value: number, other: number): number {
	let result = 0;
	if (value > 0) result = 1;
	else result = 2;
	if (value > 0) {
		result = 1;
	} else result = 2;
	if (value > 0) result = 1;
	else if (other > 0) result = 2;
	if (value > 0) if (other > 0) result = 1;
	if (value > 0)
		result = 1;
	return result;
}
