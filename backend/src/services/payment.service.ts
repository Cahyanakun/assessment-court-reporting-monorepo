import { AppDataSource } from '../config/database';
import { Job } from '../entities/Job.entity';
import { Payment, PaymentRoleType, PaymentStatus } from '../entities/Payment.entity';

export async function calculatePayment(jobId: string) {
  const jobRepository = AppDataSource.getRepository(Job);
  const paymentRepository = AppDataSource.getRepository(Payment);

  const job = await jobRepository.findOne({
    where: { id: jobId },
    relations: {
      reporter: true,
      editor: true,
    },
  });

  if (!job) {
    throw new Error('Job not found');
  }

  const reporterAmount = job.reporter
    ? job.duration * Number(job.reporter.rate)
    : 0;
  const editorAmount = job.editor ? Number(job.editor.rate) : 0;

  if (job.reporter) {
    let reporterPayment = await paymentRepository.findOne({
      where: {
        job: { id: jobId },
        user: { id: job.reporter.id },
        role_type: PaymentRoleType.REPORTER,
      },
    });

    if (reporterPayment) {
      reporterPayment.amount = reporterAmount;
      await paymentRepository.save(reporterPayment);
    } else {
      reporterPayment = paymentRepository.create({
        job,
        user: job.reporter,
        role_type: PaymentRoleType.REPORTER,
        amount: reporterAmount,
        status: PaymentStatus.PENDING,
      });
      await paymentRepository.save(reporterPayment);
    }
  }

  if (job.editor) {
    let editorPayment = await paymentRepository.findOne({
      where: {
        job: { id: jobId },
        user: { id: job.editor.id },
        role_type: PaymentRoleType.EDITOR,
      },
    });

    if (editorPayment) {
      editorPayment.amount = editorAmount;
      await paymentRepository.save(editorPayment);
    } else {
      editorPayment = paymentRepository.create({
        job,
        user: job.editor,
        role_type: PaymentRoleType.EDITOR,
        amount: editorAmount,
        status: PaymentStatus.PENDING,
      });
      await paymentRepository.save(editorPayment);
    }
  }

  return {
    job: {
      id: job.id,
      case_name: job.case_name,
      duration: job.duration,
    },
    reporter: {
      name: job.reporter ? job.reporter.name : 'Unassigned',
      amount: reporterAmount,
    },
    editor: {
      name: job.editor ? job.editor.name : 'Unassigned',
      amount: editorAmount,
    },
    total: reporterAmount + editorAmount,
  };
}

export async function getPaymentByJob(jobId: string): Promise<Payment[]> {
  const paymentRepository = AppDataSource.getRepository(Payment);
  return await paymentRepository.find({
    where: { job: { id: jobId } },
    relations: { user: true },
  });
}

export async function updatePaymentStatus(
  paymentId: string,
  status: PaymentStatus
): Promise<Payment> {
  const paymentRepository = AppDataSource.getRepository(Payment);
  const payment = await paymentRepository.findOne({
    where: { id: paymentId },
  });
  if (!payment) {
    throw new Error('Payment not found');
  }
  payment.status = status;
  return await paymentRepository.save(payment);
}
