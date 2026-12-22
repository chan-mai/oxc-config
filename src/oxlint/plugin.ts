type Position = {
	line: number;
};

type SourceLocation = {
	start: Position;
	end: Position;
};

type Statement = {
	type: string;
	loc: SourceLocation;
};

type IfStatement = Statement & {
	test?: Statement;
	consequent: Statement;
	alternate?: Statement | null;
};

type Token = {
	loc: SourceLocation;
};

type SourceCode = {
	getTokenAfter(node: Statement): Token | null;
	getTokenBefore(node: Statement): Token | null;
};

type RuleContext = {
	sourceCode: SourceCode;
	report(descriptor: { node: Statement; message: string }): void;
};

const nestedControlTypes: Record<string, true> = {
	IfStatement: true,
	ForStatement: true,
	ForInStatement: true,
	ForOfStatement: true,
	WhileStatement: true,
	DoWhileStatement: true,
	SwitchStatement: true,
	TryStatement: true,
	WithStatement: true,
	LabeledStatement: true,
};

const elseMessage = 'Use braces for if-else branches.';
const nestedMessage = 'Use braces for nested control flow.';
const multiLineMessage = 'Use braces for multi-line if statements.';

function isIfStatement(node: Statement | null | undefined): node is IfStatement {
	return node?.type === 'IfStatement';
}

function isSingleLine(node: Statement, line: number): boolean {
	return node.loc.start.line === line && node.loc.end.line === line;
}

function checkElseBranch(branch: Statement, keywordLine: number, context: RuleContext): void {
	if (branch.type === 'BlockStatement') return;
	if (isSingleLine(branch, keywordLine)) {
		context.report({ node: branch, message: elseMessage });
	}
}

function checkIfChain(root: IfStatement, context: RuleContext, visited: WeakSet<object>): void {
	let current: IfStatement = root;
	let hasElse = false;
	for (;;) {
		visited.add(current);
		const conditionEndToken = current.test ? context.sourceCode.getTokenAfter(current.test) : null;
		const conditionEndLine = conditionEndToken?.loc.end.line ?? current.loc.start.line;
		if (isIfStatement(current.alternate)) {
			hasElse = true;
			checkElseBranch(current.consequent, conditionEndLine, context);
			current = current.alternate;
			continue;
		}
		if (current.alternate) {
			hasElse = true;
			checkElseBranch(current.consequent, conditionEndLine, context);
			if (current.alternate.type !== 'BlockStatement') {
				const elseToken = context.sourceCode.getTokenBefore(current.alternate);
				if (elseToken && isSingleLine(current.alternate, elseToken.loc.start.line)) {
					context.report({ node: current.alternate, message: elseMessage });
				}
			}
			return;
		}
		if (hasElse) {
			checkElseBranch(current.consequent, conditionEndLine, context);
		} else if (current.consequent.type !== 'BlockStatement' && isSingleLine(current.consequent, conditionEndLine)) {
			if (current.loc.start.line !== current.loc.end.line) {
				context.report({ node: current.consequent, message: multiLineMessage });
			} else if (nestedControlTypes[current.consequent.type]) {
				context.report({ node: current.consequent, message: nestedMessage });
			}
		}
		return;
	}
}

// NOTE: oxlint-pluginのエントリポイントにdefault exportが必要
// oxlint-disable-next-line import/no-default-export
export default {
	meta: { name: 'oxc-config' },
	rules: {
		'if-braces': {
			meta: {
				type: 'suggestion',
				docs: { description: 'Require braces for if-else branches and nested control flow' },
				schema: [],
			},
			create(context: RuleContext) {
				const visited = new WeakSet<object>();
				return {
					IfStatement(node: IfStatement) {
						if (visited.has(node)) return;
						checkIfChain(node, context, visited);
					},
				};
			},
		},
	},
};
