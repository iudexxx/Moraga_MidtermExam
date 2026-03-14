export interface CD {
  id: string;
  title: string;
  artist: string;
  availableCopies: number;
}

export interface BorrowedCD {
  id: string;
  cdId: string;
  cdTitle: string;
  cdArtist: string;
  borrowerName: string;
  borrowDate: string;
  dueDate: string;
  penalty: number;
}