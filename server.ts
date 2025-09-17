import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

// In-memory task storage (replace with database in production)
interface Task {
	id: string
	title: string
	description: string
	status: 'pending' | 'in-progress' | 'completed'
	createdAt: Date
}

const tasks: Task[] = []

const server = new McpServer({
	name: 'task-manager',
	version: '1.0.0',
})

// Tool: Create a new task
server.tool(
	'create-task',
	'Create a new task in the task manager',
	{
		title: z.string().describe('Task title'),
		description: z.string().describe('Task description'),
		status: z.enum(['pending', 'in-progress', 'completed']).default('pending'),
	},
	async ({ title, description, status }) => {
		const task: Task = {
			id: Math.random().toString(36).substr(2, 9),
			title,
			description,
			status,
			createdAt: new Date(),
		}

		tasks.push(task)

		return {
			content: [
				{
					type: 'text',
					text: `Created task: ${task.title} (ID: ${task.id})`,
				},
			],
		}
	},
)

// Tool: List all tasks
server.tool('list-tasks', 'List all tasks in the task manager', {}, async () => {
	return {
		content: [
			{
				type: 'text',
				text: JSON.stringify(tasks, null, 2),
			},
		],
	}
})

// Tool: Update task status
server.tool(
	'update-task-status',
	'Update the status of a task',
	{
		id: z.string().describe('Task ID'),
		status: z.enum(['pending', 'in-progress', 'completed']).describe('New status'),
	},
	async ({ id, status }) => {
		const task = tasks.find(t => t.id === id)
		if (!task) {
			return {
				content: [
					{
						type: 'text',
						text: `Task with ID ${id} not found`,
					},
				],
			}
		}

		task.status = status
		return {
			content: [
				{
					type: 'text',
					text: `Updated task ${task.title} to status: ${status}`,
				},
			],
		}
	},
)

// Start the server
async function main() {
	const transport = new StdioServerTransport()
	await server.connect(transport)
}

main().catch(console.error)
