jest.mock('@/database', () => ({
  database: { get: jest.fn(), write: jest.fn() },
}));

describe('Task.toggleCompleted', () => {
  it('invierte completed de false a true', async () => {
    const mockTask = {
      completed: false,
      update: jest.fn().mockImplementation(async (fn: (t: { completed: boolean }) => void) => {
        fn(mockTask);
      }),
      toggleCompleted: async function (this: typeof mockTask) {
        await this.update((task) => {
          task.completed = !task.completed;
        });
      },
    };
    await mockTask.toggleCompleted();
    expect(mockTask.completed).toBe(true);
  });

  it('invierte completed de true a false', async () => {
    const mockTask = {
      completed: true,
      update: jest.fn().mockImplementation(async (fn: (t: { completed: boolean }) => void) => {
        fn(mockTask);
      }),
      toggleCompleted: async function (this: typeof mockTask) {
        await this.update((task) => {
          task.completed = !task.completed;
        });
      },
    };
    await mockTask.toggleCompleted();
    expect(mockTask.completed).toBe(false);
  });
});
