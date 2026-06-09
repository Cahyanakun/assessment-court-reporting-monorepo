import { Request, Response } from 'express';
import * as paymentService from '../services/payment.service';

export async function calculatePayment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await paymentService.calculatePayment(id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function getPaymentByJob(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const result = await paymentService.getPaymentByJob(id);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}

export async function updatePaymentStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status } = req.body;
    const result = await paymentService.updatePaymentStatus(id, status);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
}
