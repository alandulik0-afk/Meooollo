import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  EMAIL_MAX_LENGTH,
  NOTE_MAX_LENGTH,
  RECIPIENT_NAME_MAX_LENGTH,
  type OrderStatus,
  type PukOrder,
} from './email';

interface FirestoreOrderDoc {
  id: string;
  variantId: 'original' | 'extra' | 'natt';
  quantity: number;
  recipientEmail: string;
  recipientName: string;
  note: string;
  price: number;
  status: OrderStatus;
  createdAt?: Timestamp | null;
}

function mapDocToOrder(data: FirestoreOrderDoc, fallbackId: string): PukOrder {
  const createdAt =
    data.createdAt && typeof data.createdAt.toDate === 'function'
      ? data.createdAt.toDate().toISOString()
      : new Date().toISOString();

  return {
    id: data.id || fallbackId,
    variantId: data.variantId,
    quantity: data.quantity,
    recipientEmail: data.recipientEmail,
    recipientName: data.recipientName || '',
    note: data.note || '',
    price: data.price ?? 0,
    status: data.status || 'skickad',
    createdAt,
  };
}

export async function createOrderInFirestore(order: PukOrder): Promise<void> {
  const path = `orders/${order.id}`;
  try {
    await setDoc(doc(db, 'orders', order.id), {
      id: order.id,
      variantId: order.variantId,
      quantity: Math.min(10, Math.max(1, Math.trunc(order.quantity))),
      recipientEmail: order.recipientEmail.trim().slice(0, EMAIL_MAX_LENGTH),
      recipientName: order.recipientName.trim().slice(0, RECIPIENT_NAME_MAX_LENGTH),
      note: order.note.trim().slice(0, NOTE_MAX_LENGTH),
      price: 0,
      status: 'skickad',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOwnerOrders(
  onData: (orders: PukOrder[]) => void,
  onError: (error: Error) => void,
): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((snapshotDoc) =>
        mapDocToOrder(snapshotDoc.data() as FirestoreOrderDoc, snapshotDoc.id),
      );
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrappedError) {
        onError(
          wrappedError instanceof Error ? wrappedError : new Error(String(wrappedError)),
        );
      }
    },
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderInFirestore(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
