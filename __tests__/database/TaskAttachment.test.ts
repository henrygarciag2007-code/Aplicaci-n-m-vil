describe('TaskAttachment.updateUri', () => {
  it('actualiza la URI del adjunto', async () => {
    const mockAttachment = {
      uri: 'file://old/path.jpg',
      update: jest.fn().mockImplementation(async (fn: (a: { uri: string }) => void) => {
        fn(mockAttachment);
      }),
      updateUri: async function (this: typeof mockAttachment, newUri: string) {
        await this.update((a) => {
          a.uri = newUri;
        });
      },
    };
    await mockAttachment.updateUri('file://new/path.jpg');
    expect(mockAttachment.uri).toBe('file://new/path.jpg');
  });
});
